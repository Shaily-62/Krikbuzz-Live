export class ApiError extends Error {
  constructor(status, code, message) { super(message); this.status = status; this.code = code; }
}
export const notFound = (req, res, next) => next(new ApiError(404, 'NOT_FOUND', 'Route not found'));
export function errorHandler(err, req, res, next) {
  if (err.code === 11000) err = new ApiError(409, 'DUPLICATE', 'Resource already exists');
  const status = err.status || 500;
  if (status >= 500) console.error(req.id, err.stack);
  res.status(status).json({ success: false,
    message: status >= 500 ? 'Something went wrong' : err.message,
    code: status >= 500 ? 'INTERNAL_ERROR' : err.code || 'BAD_REQUEST' });
}
