import { Router } from "express";
import * as auth from "../services/auth.service.js";
import { authenticate } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { rateLimit } from "../middleware/rateLimit.js";
import {
  signupSchema,
  loginSchema,
  googleSchema,
} from "../validators/auth.validator.js";

const r = Router();

const send =
  (fn, status = 200) =>
  async (req, res) =>
    res.status(status).json(await fn(req));
r.post(
  "/signup",
  rateLimit("signup", 3, 900),
  validate(signupSchema),
  send((q) => auth.signup(q.body), 201),
);
r.post(
  "/login",
  rateLimit("login-ip", 5, 900),
  validate(loginSchema),
  rateLimit("login-account", 5, 900, (q) => q.body.email),
  send((q) => auth.login(q.body)),
);
r.post(
  "/google",
  rateLimit("google", 5, 900),
  validate(googleSchema),
  send((q) => auth.googleLogin(q.body)),
);
r.post(
  "/google/link",
  rateLimit("link", 5, 900),
  authenticate,
  validate(googleSchema),
  send((q) => auth.linkGoogle(q.user, q.body)),
);
r.get(
  "/me",
  authenticate,
  send(async (q) => ({ user: auth.publicUser(q.user) })),
);
export default r;
