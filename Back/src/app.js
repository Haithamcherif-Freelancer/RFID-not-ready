import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import morgan from 'morgan';
import { globalRateLimiter } from './middleware/rateLimiter.js';
import { errorHandler } from './middleware/errorHandler.js';
import { notFoundHandler } from './middleware/notFoundHandler.js';
import { v1Router } from './routes/v1/index.js';
import { logger } from './utils/logger.js';

const app = express();

// Disable ETag to prevent 304 Not Modified in development
app.set('etag', false);

// ── Security ──────────────────────────────────────────────────
app.use(helmet());
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

// ── Request Parsing ───────────────────────────────────────────
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// ── Logging ───────────────────────────────────────────────────
app.use(morgan('combined', {
  stream: { write: (message) => logger.http(message.trim()) },
  skip: () => process.env.NODE_ENV === 'test',
}));

// ── Rate Limiting ─────────────────────────────────────────────
app.use(globalRateLimiter);

// ── Health Check & Root ──────────────────────────────────────
app.get('/health', (_req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    service: 'Warehouse Management API',
    version: process.env.API_VERSION || 'v1',
  });
});

app.get('/favicon.ico', (_req, res) => res.status(204).end());

app.get('/', (_req, res) => {
  res.json({
    service: 'Smart Warehouse Management System API',
    status: 'running',
    health: '/health',
    api: '/api/v1',
  });
});

// ── API Routes ────────────────────────────────────────────────
app.use('/api/v1', v1Router);

// ── 404 & Error Handlers ──────────────────────────────────────
app.use(notFoundHandler);
app.use(errorHandler);

export { app };
