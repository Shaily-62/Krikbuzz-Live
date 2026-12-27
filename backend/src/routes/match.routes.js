import { Router } from "express";
import mongoose from "mongoose";
import { z } from "zod";
import { Match } from "../models/Match.model.js";
import { Ball } from "../models/Ball.model.js";
import { authenticate, authorize } from "../middleware/auth.js";
import { rateLimit } from "../middleware/rateLimit.js";
import { validate } from "../middleware/validate.js";
import { ApiError } from "../middleware/error.js";
import { newInnings } from "../services/scoreboard.service.js";
import { resolveMatch } from "../services/match-id.service.js";

const r = Router();
const ok = (res, data) => res.json({ success: true, data, message: "Success" });
const find = async (id) => {
  const match = await resolveMatch(id);

  const { leaseOwner, leaseUntil, ...publicMatch } = match;

  return publicMatch;
};
const list = rateLimit("matches", 60, 60);
r.get("/", list, async (req, res) =>
  ok(
    res,
    await Match.find()
      .select("teams venue status innings target createdAt")
      .sort({ createdAt: -1 })
      .limit(20)
      .lean(),
  ),
);
r.get("/:id", list, async (req, res) => ok(res, await find(req.params.id)));
r.get("/:id/balls", rateLimit("balls", 30, 60), async (req, res) => {
  const since = z.coerce
    .number()
    .int()
    .min(0)
    .default(0)
    .safeParse(req.query.since);
  if (!since.success)
    throw new ApiError(
      400,
      "INVALID_SINCE",
      "since must be a non-negative integer",
    );
  const m = await find(req.params.id);
  const balls = await Ball.find({ matchId: m._id, seq: { $gt: since.data } })
    .sort({ seq: 1 })
    .limit(500)
    .lean();
  res.json({ balls, nextSince: balls.at(-1)?.seq ?? since.data });
});
const body = z
  .object({ action: z.enum(["start", "stop", "reset"]).default("start") })
  .default({});
r.post(
  "/:id/simulate",
  authenticate,
  authorize("admin"),
  rateLimit("simulate", 10, 60, (q) => q.user.id),
  validate(body),
  async (req, res) => {
    const m = await find(req.params.id);
    const { action } = req.body;
    if (action === "reset") {
      // new match, so sequence numbers are never reused
      await Match.updateOne({ _id: m._id }, { status: "completed" });
      const next = await Match.create({
        teams: m.teams,
        venue: m.venue,
        overs: m.overs,
        cards: [newInnings()],
      });
      return ok(res, { matchId: next.id });
    }
    const from =
      action === "start" ? ["scheduled", "paused", "live"] : ["live", "paused"];
    const result = await Match.updateOne(
      { _id: m._id, status: { $in: from } },
      { status: action === "start" ? "live" : "paused" },
    );
    if (!result.matchedCount)
      throw new ApiError(409, "INVALID_STATE", `Cannot ${action} this match`);
    ok(res, { matchId: m._id });
  },
);
export default r;
