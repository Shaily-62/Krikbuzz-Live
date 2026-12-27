import { WebSocketServer } from "ws";
import mongoose from "mongoose";
import { env } from "../config/env.js";
import { redis } from "../config/redis.js";
import { Ball } from "../models/Ball.model.js";
import { Match } from "../models/Match.model.js";
import { createSession } from "./session.js";

const rooms = new Map(),
  perIp = new Map();
const local = ({ matchId, event }) =>
  rooms.get(matchId)?.forEach((s) => s.push(event));
const sub = redis?.duplicate({
  enableOfflineQueue: true,
  maxRetriesPerRequest: null,
});
sub?.on("error", (e) => console.error("redis sub:", e.message));
sub?.on("message", (_, raw) => local(JSON.parse(raw)));
sub?.subscribe("match-events").catch((e) => console.error(e.message));

export const watching = (id) => rooms.has(String(id));
export async function publish(matchId, event) {
  const message = { matchId: String(matchId), event };
  if (redis?.status === "ready") {
    try {
      return await redis.publish("match-events", JSON.stringify(message));
    } catch {
      /* degraded: local only */
    }
  }
  local(message);
}

// Unique viewers per instance; several tabs of one browser count once.
function announce(id) {
  const room = rooms.get(id);
  if (!room) return;
  const current = new Set([...room].map((s) => s.viewer)).size;
  Match.findOneAndUpdate(
    { _id: id },
    { $max: { peakViewers: current } },
    { new: true, timestamps: false },
  )
    .then((m) =>
      room.forEach((s) =>
        s.push({ type: "viewers", current, peak: m?.peakViewers ?? current }),
      ),
    )
    .catch((e) => console.error("viewers:", e.message));
}

export function attachWebSocket(server) {
  const wss = new WebSocketServer({ server, path: "/ws", maxPayload: 1024 });
  wss.on("connection", async (ws, req) => {
    ws.on("error", () => ws.terminate());
    const forwarded = req.headers["x-forwarded-for"]
      ?.split(",")
      .map((s) => s.trim());
    const ip =
      (env.TRUST_PROXY && forwarded?.at(-env.TRUST_PROXY)) ||
      req.socket.remoteAddress;
    if ((perIp.get(ip) || 0) >= 20)
      return ws.close(1013, "Too many connections");
    perIp.set(ip, (perIp.get(ip) || 0) + 1);
    let room, session, id;
    ws.on("close", () => {
      perIp.get(ip) > 1 ? perIp.set(ip, perIp.get(ip) - 1) : perIp.delete(ip);
      room?.delete(session);
      if (room && !room.size) rooms.delete(id);
      else if (room) announce(id);
    });
    ws.alive = true;
    ws.on("pong", () => {
      ws.alive = true;
    });
    try {
      const q = new URL(req.url, "http://x").searchParams;
      const requestedId = q.get("matchId");
      const since = Number(q.get("since") ?? 0);

      if (!requestedId || !Number.isSafeInteger(since) || since < 0) {
        return ws.close(4400, "Bad request");
      }

      let match = null;

      if (mongoose.isValidObjectId(requestedId)) {
        match = await Match.findById(requestedId).lean();
      } else if (requestedId === "demo") {
        match = await Match.findOne({
          status: { $ne: "completed" },
        })
          .sort({ createdAt: -1 })
          .lean();

        if (!match) {
          match = await Match.findOne().sort({ createdAt: -1 }).lean();
        }
      }

      if (!match) {
        return ws.close(4404, "Match not found");
      }

      // Always use the actual MongoDB ID internally.
      id = String(match._id);
      if (ws.readyState !== ws.OPEN) return;
      if (!rooms.has(id)) rooms.set(id, new Set());
      room = rooms.get(id);
      session = createSession({
        since,
        fetchAfter: (seq) =>
          Ball.find({ matchId: id, seq: { $gt: seq } })
            .sort({ seq: 1 })
            .limit(500)
            .lean(),
        send: (e) => {
          if (ws.bufferedAmount > 1e6) return ws.terminate();
          if (ws.readyState === ws.OPEN) ws.send(JSON.stringify(e));
        },
        onError: () => ws.close(1011, "Reconnect"),
      });
      session.viewer = q.get("v")?.slice(0, 40) || ip;
      room.add(session);
      announce(id);
    } catch {
      ws.close(1011, "Reconnect");
    }
  });
  const beat = setInterval(
    () =>
      wss.clients.forEach((ws) => {
        if (!ws.alive) return ws.terminate();
        ws.alive = false;
        ws.ping();
      }),
    30000,
  );
  return () => {
    clearInterval(beat);
    wss.clients.forEach((ws) => ws.close(1012, "Restarting"));
    sub?.disconnect();
  };
}
