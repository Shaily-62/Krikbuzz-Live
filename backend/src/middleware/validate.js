import { ApiError } from './error.js';
export const validate = (schema) => (req, res, next) => {
  const r = schema.safeParse(req.body);
  if (!r.success) return next(new ApiError(400, 'VALIDATION_ERROR', r.error.issues[0].message));
  req.body = r.data;
  next();
};
