import { AppError, ValidationError } from '../utils/errors.js';
import { errorResponse } from '../utils/response.js';
import { logger } from '../utils/logger.js';

/**
 * Global Express error handler.
 * Must be the LAST middleware registered in app.js.
 *
 * Catches all errors passed via next(err) and returns a consistent JSON response.
 */
export const errorHandler = (err, req, res, next) => {
  // ── Operational errors (expected, known errors) ───────────
  if (err instanceof AppError) {
    // Log at warn level for client errors, error for server errors
    if (err.statusCode >= 500) {
      logger.error(`[${err.code}] ${err.message}`, {
        url: req.url,
        method: req.method,
        stack: err.stack,
      });
    } else {
      logger.warn(`[${err.code}] ${err.message}`, {
        url: req.url,
        method: req.method,
        userId: req.user?.sub,
      });
    }

    return errorResponse(
      res,
      err.code,
      err.message,
      err.statusCode,
      err instanceof ValidationError ? err.details : []
    );
  }

  // ── express-validator errors (if validate() middleware missed) ─
  if (err.type === 'entity.parse.failed') {
    return errorResponse(res, 'INVALID_JSON', 'Invalid JSON in request body.', 400);
  }

  // ── Unknown / programming errors ──────────────────────────
  logger.error('Unexpected error:', {
    message: err.message,
    stack: err.stack,
    url: req.url,
    method: req.method,
  });

  return errorResponse(
    res,
    'INTERNAL_ERROR',
    process.env.NODE_ENV === 'production'
      ? 'An unexpected error occurred.'
      : err.message,
    500
  );
};
