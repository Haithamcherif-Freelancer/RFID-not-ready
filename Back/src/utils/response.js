// ── Standard API Response Helpers ────────────────────────────

/**
 * Send a success response.
 * @param {import('express').Response} res
 * @param {*} data - Response payload
 * @param {number} [statusCode=200]
 */
export const successResponse = (res, data, statusCode = 200) => {
  if (!res || typeof res.status !== 'function') return null;
  return res.status(statusCode).json({
    success: true,
    data,
  });
};

/**
 * Send a paginated success response.
 * @param {import('express').Response} res
 * @param {Array} data
 * @param {{ page:number, limit:number, total:number, totalPages:number }} meta
 * @param {number} [statusCode=200]
 */
export const paginatedResponse = (res, data, meta, statusCode = 200) => {
  if (!res || typeof res.status !== 'function') return null;
  return res.status(statusCode).json({
    success: true,
    data,
    meta,
  });
};

/**
 * Send an error response.
 * @param {import('express').Response} res
 * @param {string} code - Machine-readable error code
 * @param {string} message
 * @param {number} statusCode
 * @param {Array} [details=[]]
 */
export const errorResponse = (res, code, message, statusCode = 500, details = []) => {
  if (!res || typeof res.status !== 'function') return null;
  return res.status(statusCode).json({
    success: false,
    error: { code, message, details },
    timestamp: new Date().toISOString(),
  });
};
