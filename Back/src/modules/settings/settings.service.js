import { settingsRepository } from './settings.repository.js';
import { logger } from '../../utils/logger.js';

const DEFAULT_SETTINGS = {
  LOW_STOCK_THRESHOLD: '10',
  SESSION_TIMEOUT_HOURS: '8',
  NOTIFICATION_LOW_STOCK: 'true',
  NOTIFICATION_ORDER_STATUS: 'true',
  SYSTEM_NAME: 'Smart Warehouse Management System',
};

export const settingsService = {
  getAll: async () => {
    try {
      const rows = await settingsRepository.findAll();
      const settingsMap = { ...DEFAULT_SETTINGS };
      for (const row of rows) {
        settingsMap[row.key] = row.value;
      }
      return settingsMap;
    } catch (err) {
      // Stub fallback before Ahmed's DB is wired
      return DEFAULT_SETTINGS;
    }
  },

  update: async (data) => {
    const updated = {};
    for (const [key, value] of Object.entries(data)) {
      try {
        await settingsRepository.upsert(key, String(value));
        updated[key] = String(value);
      } catch (err) {
        logger.warn(`Failed to persist setting ${key} to DB`, err);
        updated[key] = String(value);
      }
    }
    return updated;
  },
};
