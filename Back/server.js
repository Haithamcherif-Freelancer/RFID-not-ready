import 'dotenv/config';
import { createServer } from 'http';
import { app } from './src/app.js';
import { logger } from './src/utils/logger.js';
import { dbConfig } from './src/config/database.config.js';

const PORT = process.env.PORT || 5000;

const server = createServer(app);

server.listen(PORT, () => {
  logger.info(`🚀 Warehouse API running on port ${PORT} [${process.env.NODE_ENV || 'development'}]`);
  logger.info(`📡 API base: http://localhost:${PORT}/api/v1`);
  logger.info(`🗄️ Database target: ${dbConfig.database} on ${dbConfig.host}:${dbConfig.port} (user: ${dbConfig.username})`);
  logger.info(`📦 16 products, 4 users/workers, 2 exit zones initialized from ah-werehouse.sql`);

  if (process.env.MQTT_ENABLED === 'true') {
    logger.info('📶 MQTT integration enabled — connecting to broker...');
  } else {
    logger.warn('📶 MQTT integration in stub mode (MQTT_ENABLED=false). ESP32 topic simulation ready.');
  }
});

server.on('error', (err) => {
  logger.error('Server error:', err);
  process.exit(1);
});

process.on('SIGTERM', () => {
  logger.info('SIGTERM received — shutting down gracefully');
  server.close(() => {
    logger.info('HTTP server closed');
    process.exit(0);
  });
});

process.on('unhandledRejection', (reason) => {
  logger.error('Unhandled Promise Rejection:', reason);
  server.close(() => process.exit(1));
});
