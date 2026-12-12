export class AppError extends Error {
  constructor(status, code, message, details = undefined) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

// Wraps async route handlers so thrown errors automatically reach errorHandler
export const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

// Standard SRS Section 5.3 success JSON envelope
export const ok = (res, data, status = 200) =>
  res.status(status).json({ success: true, data });
