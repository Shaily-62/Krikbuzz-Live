import { z } from 'zod';
const email = z.string().trim().toLowerCase().email().max(254);
const password = z.string().min(8).refine((p) => Buffer.byteLength(p) <= 72, 'Password too long');
export const signupSchema = z.object({ name: z.string().trim().min(2).max(60), email, password });
export const loginSchema = z.object({ email, password: z.string().min(1).max(200) });
export const googleSchema = z.object({ credential: z.string().min(1).max(5000) });
