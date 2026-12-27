import mongoose from "mongoose";
const schema = new mongoose.Schema(
  {
    matchId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Match",
      required: true,
    },
    innings: Number,
    seq: Number,
    over: Number,
    ball: Number,
    batsman: Number,
    bowler: Number,
    batterRuns: Number,
    extras: Number,
    totalRuns: Number,
    extraType: String,
    isLegalDelivery: Boolean,
    isWicket: Boolean,
    wicketType: String,
    dismissedPlayer: Number,
    score: mongoose.Schema.Types.Mixed,
  },
  { timestamps: true },
);
schema.index({ matchId: 1, seq: 1 }, { unique: true });
schema.index({ matchId: 1, innings: 1, seq: 1 });
export const Ball = mongoose.model("Ball", schema);
