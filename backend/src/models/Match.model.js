import mongoose from "mongoose";
const schema = new mongoose.Schema(
  {
    teams: { type: [String], required: true },
    venue: String,
    status: {
      type: String,
      enum: ["scheduled", "live", "paused", "completed"],
      default: "scheduled",
    },
    overs: { type: Number, default: 20 },
    innings: { type: Number, default: 1 },
    cards: [mongoose.Schema.Types.Mixed],
    target: { type: Number, default: null },
    currentSequence: { type: Number, default: 0 },
    openOver: { type: Number, default: 1 },
    peakViewers: { type: Number, default: 0 },
    predictionCount: { type: Number, default: 0 },
    leaseOwner: String,
    leaseUntil: Date,
  },
  { timestamps: true },
);
schema.index({ status: 1, createdAt: -1 });
export const Match = mongoose.model("Match", schema);
