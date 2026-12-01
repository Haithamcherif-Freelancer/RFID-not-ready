import mysql from 'mysql2/promise';
import { dbConfig } from './database.config.js';

export const database = mysql.createPool({
  host: dbConfig.host,
  port: dbConfig.port,
  database: dbConfig.database,
  user: dbConfig.username,
  password: dbConfig.password,
  waitForConnections: true,
  connectionLimit: dbConfig.pool.max,
  queueLimit: 0,
});
