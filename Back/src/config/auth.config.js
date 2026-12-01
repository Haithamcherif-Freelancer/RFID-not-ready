// ── JWT Configuration ─────────────────────────────────────────
export const authConfig = {
  jwtSecret: process.env.JWT_SECRET || 'INSECURE_DEFAULT_CHANGE_IN_PRODUCTION',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '8h',
  bcryptRounds: 12,
};
