import bcrypt from "bcrypt";
import mongoose from "mongoose";
import { env } from "../config/env.js";
import { redis } from "../config/redis.js";
import { User } from "../models/User.model.js";
const { ADMIN_EMAIL: email, ADMIN_PASSWORD: password } = process.env;
if (!email || !password || password.length < 12)
  throw new Error("Set ADMIN_EMAIL and ADMIN_PASSWORD (12+ characters)");
await mongoose.connect(env.MONGODB_URI);
if (await User.exists({ email: email.toLowerCase() }))
  console.log("Account already exists; not changed");
else {
  await User.create({
    name: "Admin",
    email,
    passwordHash: await bcrypt.hash(password, 12),
    role: "admin",
  });
  console.log("Admin created");
}
await mongoose.disconnect();
redis?.disconnect();
