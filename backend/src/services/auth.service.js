import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { OAuth2Client } from 'google-auth-library';
import { env } from '../config/env.js';
import { User } from '../models/User.model.js';
import { ApiError } from '../middleware/error.js';

const google = new OAuth2Client();
const dummyHash = bcrypt.hashSync('timing-equaliser', 12);
export const publicUser = (u) => ({ id: u.id, name: u.name, email: u.email, role: u.role, profilePicture: u.profilePicture });
function session(user) {
  if (!user.isActive) throw new ApiError(403, 'ACCOUNT_INACTIVE', 'Account is inactive');
  const token = jwt.sign({ sub: user.id, tv: user.tokenVersion }, env.JWT_SECRET, { expiresIn: env.JWT_EXPIRES_IN });
  return { token, user: publicUser(user) };
}
export async function signup({ name, email, password }) {
  const passwordHash = await bcrypt.hash(password, 12);
  return session(await User.create({ name, email, passwordHash, role: 'fan' }));
}
export async function login({ email, password }) {
  const user = await User.findOne({ email }).select('+passwordHash');
  const ok = await bcrypt.compare(password, user?.passwordHash || dummyHash);
  if (!user?.passwordHash || !ok) throw new ApiError(401, 'INVALID_CREDENTIALS', 'Invalid email or password');
  return session(user);
}
async function verifyGoogle(credential) {
  if (!env.GOOGLE_CLIENT_ID) throw new ApiError(503, 'GOOGLE_DISABLED', 'Google sign-in unavailable');
  let p;
  try {
    p = (await google.verifyIdToken({ idToken: credential, audience: env.GOOGLE_CLIENT_ID })).getPayload();
  } catch { throw new ApiError(401, 'INVALID_GOOGLE_TOKEN', 'Google sign-in failed'); }
  if (!p.email_verified) throw new ApiError(401, 'EMAIL_NOT_VERIFIED', 'Google email is not verified');
  return { ...p, email: p.email.toLowerCase() };
}
export async function googleLogin({ credential }) {
  const p = await verifyGoogle(credential);
  let user = await User.findOne({ googleId: p.sub });
  if (!user) {
    if (await User.exists({ email: p.email }))
      throw new ApiError(409, 'ACCOUNT_LINK_REQUIRED', 'Log in with your password, then link Google');
    user = await User.create({ googleId: p.sub, email: p.email, profilePicture: p.picture,
      name: (p.name || p.email.split('@')[0]).slice(0, 60) });
  }
  return session(user);
}
export async function linkGoogle(user, { credential }) {
  const p = await verifyGoogle(credential);
  if (p.email !== user.email) throw new ApiError(409, 'LINK_CONFLICT', 'Google email does not match');
  if (user.googleId && user.googleId !== p.sub) throw new ApiError(409, 'LINK_CONFLICT', 'A different Google account is linked');
  user.googleId = p.sub;
  await user.save();
  return session(user);
}
