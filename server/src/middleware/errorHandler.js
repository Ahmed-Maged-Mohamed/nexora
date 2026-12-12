import multer from 'multer';
import { AppError } from '../utils/errors.js';

// Central Express error handler (SRS 5.3 & NFR-15: never leak secrets or stack traces)
export function errorHandler(err, _req, res, _next) {
  if (err instanceof AppError) {
    return res.status(err.status).json({
      success: false,
      error: { code: err.code, message: err.message, ...(err.details && { details: err.details }) },
    });
  }

  if (err instanceof multer.MulterError) {
    const message = err.code === 'LIMIT_FILE_SIZE'
      ? 'PDF attachment must be 5 MB or smaller.'
      : err.message;
    return res.status(400).json({ success: false, error: { code: 'UPLOAD_ERROR', message } });
  }

  // Prisma known errors (unique violation / record not found)
  if (err?.code === 'P2002') {
    return res.status(409).json({
      success: false,
      error: { code: 'CONFLICT', message: 'A duplicate record already exists.' },
    });
  }
  if (err?.code === 'P2025') {
    return res.status(404).json({
      success: false,
      error: { code: 'NOT_FOUND', message: 'Requested record was not found.' },
    });
  }

  console.error('Unhandled error:', err?.message || err);
  return res.status(500).json({
    success: false,
    error: { code: 'INTERNAL_ERROR', message: 'Something went wrong on the server.' },
  });
}
