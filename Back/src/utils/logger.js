import { createLogger, format, transports, addColors } from 'winston';
import { appConfig } from '../config/app.config.js';

const { combine, timestamp, printf, colorize, errors, json } = format;

// ── Development format: colorized, readable ───────────────────
const devFormat = combine(
  colorize({ all: true }),
  timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  errors({ stack: true }),
  printf(({ level, message, timestamp, stack }) => {
    return stack
      ? `[${timestamp}] ${level}: ${message}\n${stack}`
      : `[${timestamp}] ${level}: ${message}`;
  })
);

// ── Production format: JSON ───────────────────────────────────
const prodFormat = combine(
  timestamp(),
  errors({ stack: true }),
  json()
);

export const logger = createLogger({
  level: appConfig.isDev ? 'debug' : 'info',
  format: appConfig.isProd ? prodFormat : devFormat,
  transports: [
    new transports.Console(),
    new transports.File({ filename: 'logs/error.log', level: 'error' }),
    new transports.File({ filename: 'logs/combined.log' }),
  ],
  exceptionHandlers: [
    new transports.File({ filename: 'logs/exceptions.log' }),
  ],
  rejectionHandlers: [
    new transports.File({ filename: 'logs/rejections.log' }),
  ],
  silent: process.env.NODE_ENV === 'test',
});

// Add http level (used by morgan)
addColors({ http: 'magenta' });
