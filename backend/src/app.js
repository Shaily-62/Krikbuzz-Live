import express from "express";
import cors from "cors";
import helmet from "helmet";
import mongoose from "mongoose";
import { randomUUID } from "node:crypto";
import { env } from "./config/env.js";
import { redis } from "./config/redis.js";
import liveRoutes from "./routes/live.routes.js";
import authRoutes from "./routes/auth.routes.js";
import matchRoutes from "./routes/match.routes.js";
import { notFound, errorHandler } from "./middleware/error.js";
export const app = express();

app.set("trust proxy", env.TRUST_PROXY);

app.use((req, res, next) => {
  req.id = randomUUID();
  res.set("X-Request-Id", req.id);
  next();
});

app.use(
  helmet(),
  cors({ origin: env.CLIENT_ORIGIN }),
  express.json({ limit: "10kb" }),
);

app.get("/api/health", (req, res) => res.json({ status: "ok" }));
app.get("/api/health/ready", (req, res) => {
  const mongo = mongoose.connection.readyState === 1;
  res
    .status(mongo ? 200 : 503)
    .json({ mongo, redis: redis?.status === "ready" });
});
app.use("/api/auth", authRoutes);

app.use("/api/matches", matchRoutes);

app.use("/api/matches", liveRoutes);
app.use(notFound, errorHandler);
