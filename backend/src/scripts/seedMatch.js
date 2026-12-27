import mongoose from "mongoose";
import { env } from "../config/env.js";
import { Match } from "../models/Match.model.js";
import { newInnings } from "../services/scoreboard.service.js";
await mongoose.connect(env.MONGODB_URI);
const m = await Match.create({
  teams: ["Mumbai Mavericks", "Pune Panthers"],
  venue: "Demo Ground",
  cards: [newInnings()],
});
console.log("Match id:", m.id);
await mongoose.disconnect();
