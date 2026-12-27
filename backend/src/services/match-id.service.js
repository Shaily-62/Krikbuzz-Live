import mongoose from "mongoose";
import { Match } from "../models/Match.model.js";
import { ApiError } from "../middleware/error.js";

export async function resolveMatch(id) {
  let match = null;

  // Existing MongoDB ID: preserve current behavior.
  if (mongoose.isValidObjectId(id)) {
    match = await Match.findById(id).lean();
  }

  // Public demo alias: resolve to the latest non-completed match.
  if (!match && id === "demo") {
    match = await Match.findOne({
      status: { $ne: "completed" },
    })
      .sort({ createdAt: -1 })
      .lean();

    // Fallback if every existing match is completed.
    if (!match) {
      match = await Match.findOne().sort({ createdAt: -1 }).lean();
    }
  }

  if (!match) {
    throw new ApiError(404, "MATCH_NOT_FOUND", "Match not found");
  }

  return match;
}
