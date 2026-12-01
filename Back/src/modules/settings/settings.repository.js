let settingsStore = {
  lowStockThreshold: '5',
  pickingTimeoutHours: '8',
  dbName: 'ah-werehouse',
  mqttTopicLed: 'warehouse/picking/led/command',
  mqttTopicRfid: 'warehouse/rfid/scan',
};

export const settingsRepository = {
  findAll: async () => {
    return Object.entries(settingsStore).map(([key, value]) => ({
      key,
      value,
      updatedAt: new Date().toISOString(),
    }));
  },

  findByKey: async (key) => {
    if (key in settingsStore) {
      return { key, value: settingsStore[key] };
    }
    return null;
  },

  upsert: async (key, value) => {
    settingsStore[key] = String(value);
    return { key, value: settingsStore[key], updatedAt: new Date().toISOString() };
  },
};
