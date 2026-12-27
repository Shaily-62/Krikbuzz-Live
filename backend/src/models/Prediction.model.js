import mongoose from "mongoose";
const id = mongoose.Schema.Types.ObjectId;
const schema = new mongoose.Schema(
  {
    userId: { type: id, ref: "User" },
    matchId: { type: id, ref: "Match" },
    innings: Number,
    over: Number,
    bucket: String,
    actualRuns: Number,
    pointsAwarded: Number,
    status: {
      type: String,
      enum: ["pending", "scored", "void"],
      default: "pending",
    },
  },
  { timestamps: true },
);
schema.index({ userId: 1, matchId: 1, innings: 1, over: 1 }, { unique: true });
schema.index({ matchId: 1, status: 1 });
export const Prediction = mongoose.model("Prediction", schema);
