import mongoose from "mongoose";
const schema = new mongoose.Schema(
  {
    matchId: mongoose.Schema.Types.ObjectId,
    type: String,
    payload: mongoose.Schema.Types.Mixed,
    publishedAt: { type: Date, default: null },
  },
  { timestamps: true },
);
schema.index({ publishedAt: 1, createdAt: 1 });
schema.index(
  { publishedAt: 1 },
  {
    expireAfterSeconds: 86400,
    partialFilterExpression: { publishedAt: { $type: "date" } },
    name: "published_ttl",
  },
);
export const OutboxEvent = mongoose.model("OutboxEvent", schema);
