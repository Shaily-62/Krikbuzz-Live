import mongoose from "mongoose";
const id = mongoose.Schema.Types.ObjectId;
const schema = new mongoose.Schema(
  {
    matchId: id,
    userId: id,
    name: String,
    text: String,
    moderationStatus: String,
  },
  { timestamps: true },
);
schema.index({ matchId: 1, _id: -1 });
export const ChatMessage = mongoose.model("ChatMessage", schema);
