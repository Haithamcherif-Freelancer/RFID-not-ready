// ============================================================
//  DATABASE CONFIGURATION — AH WAREHOUSE MARIA/MYSQL SYNC
// ============================================================

export const dbConfig = {
  host:     process.env.DB_HOST || '127.0.0.1',
  port:     parseInt(process.env.DB_PORT || '3306', 10),
  database: process.env.DB_NAME || 'ah-werehouse',
  username: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  dialect:  process.env.DB_DIALECT || 'mysql',
  logging:  process.env.NODE_ENV === 'development',
  pool: {
    max: 10,
    min: 0,
    acquire: 30000,
    idle: 10000,
  },
};
