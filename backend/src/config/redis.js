import Redis from 'ioredis';
import { env } from './env.js';
export const redis = env.REDIS_URL
  ? new Redis(env.REDIS_URL, { maxRetriesPerRequest: 1, enableOfflineQueue: false })
  : null;
redis?.on('error', (e) => console.error('redis:', e.message));
