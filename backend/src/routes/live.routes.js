import { Router } from "express";
import mongoose from "mongoose";
import { z } from "zod";
import { Match } from "../models/Match.model.js";
import { ChatMessage } from "../models/ChatMessage.model.js";
import { authenticate, authorize } from "../middleware/auth.js";
import { rateLimit } from "../middleware/rateLimit.js";
import { validate } from "../middleware/validate.js";
import { ApiError } from "../middleware/error.js";
import { predict, leaderboard } from "../services/prediction.service.js";
import { BUCKETS } from "../services/prediction.rules.js";
import { moderate } from "../services/moderation.service.js";
import { publish } from "../websocket/hub.js";
import { resolveMatch } from "../services/match-id.service.js";
import { ask, Commentary } from "../services/ai.service.js";

const r = Router();

const ok = (res, data, status = 200) =>
  res.status(status).json({ success: true, data, message: "Success" });
const exists = async (req, res, next) => {
  const match = await resolveMatch(req.params.id);
  req.matchId = String(match._id);
  next();
};
const fan = [authenticate, authorize("fan")];
const read = rateLimit("live-read", 60, 60);
const user = (q) => q.user.id;
r.post(
  "/:id/predictions",
  fan,
  rateLimit("predict", 5, 60, user),
  exists,
  validate(
    z.object({
      innings: z.number().int().min(1).max(2),
      over: z.number().int().min(1),
      bucket: z.enum(BUCKETS),
    }),
  ),
  async (req, res) => {
    await predict(req.params.id, req.user.id, req.body);
    ok(res, req.body, 201);
  },
);
r.get("/:id/leaderboard", read, exists, async (req, res) =>
  ok(res, await leaderboard(req.params.id)),
);
r.post(
  "/:id/chat",
  fan,
  rateLimit("chat", 5, 10, user),
  exists,
  validate(z.object({ text: z.string().trim().min(1).max(300) })),
  async (req, res) => {
    await moderate(req.body.text);
    const m = await ChatMessage.create({
      matchId: req.params.id,
      userId: req.user.id,
      name: req.user.name,
      text: req.body.text,
      moderationStatus: "approved",
    });
    const message = {
      id: m.id,
      name: m.name,
      text: m.text,
      createdAt: m.createdAt,
    };
    await publish(req.params.id, { type: "chat", ...message });
    ok(res, message, 201);
  },
);
r.get("/:id/chat", read, exists, async (req, res) => {
  const { before } = req.query;
  const filter = {
    matchId: req.params.id,
    ...(mongoose.isValidObjectId(before) && { _id: { $lt: before } }),
  };
  ok(
    res,
    await ChatMessage.find(filter)
      .select("name text createdAt")
      .sort({ _id: -1 })
      .limit(50)
      .lean(),
  );
});
r.post(
  "/:id/ask",
  fan,
  rateLimit("ask", 5, 60, user),
  exists,
  validate(z.object({ question: z.string().trim().min(3).max(200) })),
  async (req, res) =>
    res.json({ answer: await ask(req.params.id, req.body.question) }),
);
r.get("/:id/commentary", read, exists, async (req, res) =>
  ok(
    res,
    await Commentary.find({ matchId: req.params.id })
      .sort({ ballSeq: -1 })
      .limit(50)
      .lean(),
  ),
);
export default r;
