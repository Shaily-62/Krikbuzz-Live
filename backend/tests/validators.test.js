import { test, expect } from 'vitest';
import { signupSchema } from '../src/validators/auth.validator.js';
const base = { name: 'Fan', email: ' A@B.com ', password: 'longenough1' };
test('normalizes email and drops a self-assigned role', () => {
  const out = signupSchema.parse({ ...base, role: 'admin' });
  expect(out.email).toBe('a@b.com');
  expect(out.role).toBeUndefined();
});
test('rejects a short password', () => {
  expect(signupSchema.safeParse({ ...base, password: 'short' }).success).toBe(false);
});
