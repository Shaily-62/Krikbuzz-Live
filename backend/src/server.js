import mongoose from "mongoose";
import { attachWebSocket } from "./websocket/hub.js";
import { startOutbox } from "./services/outbox.service.js";
import { app } from "./app.js";
import { env } from "./config/env.js";
import { redis } from "./config/redis.js";
import { startSimulatorLoop } from "./services/simulator.service.js";
await mongoose.connect(env.MONGODB_URI);
const server = app.listen(env.PORT, () => console.log(`API on ${env.PORT}`));
const loop = startSimulatorLoop();
const outbox = startOutbox();
const closeSockets = attachWebSocket(server);
for (const signal of ["SIGINT", "SIGTERM"])
  process.once(signal, () => {
    clearInterval(loop);
    clearInterval(outbox);
    closeSockets();
    setTimeout(() => process.exit(1), 10000).unref();
    server.close(async () => {
      await mongoose.disconnect();
      redis?.disconnect();
      process.exit(0);
    });
  });
