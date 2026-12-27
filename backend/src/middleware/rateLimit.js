import { RateLimiterMemory, RateLimiterRedis } from 'rate-limiter-flexible';
import { redis } from '../config/redis.js';
import { ApiError } from './error.js';
export function rateLimit(name, points, duration, keyFn = (req) => req.ip) {
  const opts = { keyPrefix: name, points, duration };
  const limiter = redis
    ? new RateLimiterRedis({ ...opts, storeClient: redis, insuranceLimiter: new RateLimiterMemory(opts) })
    : new RateLimiterMemory(opts);
  return async (req, res, next) => {
    try { await limiter.consume(keyFn(req)); next(); }
    catch (r) {
      if (r instanceof Error) return next(r);
      res.set('Retry-After', String(Math.ceil(r.msBeforeNext / 1000)));
      next(new ApiError(429, 'RATE_LIMITED', 'Too many requests'));
    }
  };
}
