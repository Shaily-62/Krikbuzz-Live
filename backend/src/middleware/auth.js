import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { User } from '../models/User.model.js';
import { ApiError } from './error.js';
export async function authenticate(req, res, next) {
  let claims;
  try {
    claims = jwt.verify(req.get('authorization')?.replace(/^Bearer /, ''), env.JWT_SECRET, { algorithms: ['HS256'] });
  } catch { throw new ApiError(401, 'UNAUTHENTICATED', 'Invalid or expired token'); }
  const user = await User.findById(claims.sub);
  if (!user?.isActive || user.tokenVersion !== claims.tv) throw new ApiError(401, 'UNAUTHENTICATED', 'Session not valid');
  req.user = user;
  next();
}
export const authorize = (...roles) => (req, res, next) =>
  next(roles.includes(req.user?.role) ? undefined : new ApiError(403, 'FORBIDDEN', 'Not allowed'));
