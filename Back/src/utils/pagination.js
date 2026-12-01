// ── Pagination Helper ─────────────────────────────────────────

/**
 * Build pagination parameters from query string values.
 * @param {number|string} page  - Page number (1-based)
 * @param {number|string} limit - Items per page
 * @returns {{ page: number, limit: number, offset: number }}
 */
export const buildPagination = (page = 1, limit = 20) => {
  const p = Math.max(1, parseInt(page, 10) || 1);
  const l = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));
  return {
    page: p,
    limit: l,
    offset: (p - 1) * l,
  };
};

/**
 * Build a standard meta object for paginated responses.
 * @param {number} page
 * @param {number} limit
 * @param {number} total
 * @returns {{ page:number, limit:number, total:number, totalPages:number }}
 */
export const buildMeta = (page, limit, total) => ({
  page: Number(page),
  limit: Number(limit),
  total: Number(total),
  totalPages: Math.ceil(total / limit),
});
