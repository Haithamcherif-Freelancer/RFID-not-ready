// ============================================================
//  MQTT Integration Boundary
//  ⚠️  STUB MODE — Real implementation requires Ahmed's broker
//
//  This module is a STUB. All methods log the intended action
//  and return { sent: false } until Ahmed provides broker details.
//
//  TO ACTIVATE (Phase 5):
//    1. Ahmed provides MQTT_BROKER_URL, MQTT_USERNAME, MQTT_PASSWORD
//    2. Set MQTT_ENABLED=true in .env
//    3. Install mqtt package: npm install mqtt
//    4. Replace stub bodies with real mqtt.js publish calls
//       (see README.md → "MQTT Integration" for step-by-step)
// ============================================================

import { logger } from '../../utils/logger.js';
import { mqttConfig } from '../../config/mqtt.config.js';
import { MQTT_TOPICS, MQTT_QOS } from './mqttTopics.js';

// ── Real client placeholder ───────────────────────────────────
// Uncomment when activating:
//
// import mqtt from 'mqtt';
// let client = null;
//
// export const connectMqtt = () => {
//   client = mqtt.connect(mqttConfig.brokerUrl, {
//     clientId: mqttConfig.clientId,
//     username: mqttConfig.username,
//     password: mqttConfig.password,
//     ...mqttConfig.options,
//   });
//   client.on('connect', () => logger.info('✅ MQTT connected'));
//   client.on('error', (err) => logger.error('MQTT error', err));
//   // Subscribe to inbound topics here
// };

/**
 * Publish a payload to an MQTT topic (STUB).
 * @param {string} topic
 * @param {object} payload
 * @param {number} [qos=1]
 * @returns {{ sent: boolean, topic: string, payload: object }}
 */
const publish = async (topic, payload, qos = 1) => {
  if (!mqttConfig.enabled) {
    logger.debug(`[MQTT STUB] Would publish to "${topic}": ${JSON.stringify(payload)}`);
    return { sent: false, topic, payload };
  }

  // ── Real publish (activate in Phase 5) ───────────────────
  // return new Promise((resolve, reject) => {
  //   if (!client || !client.connected) {
  //     logger.warn('MQTT client not connected — skipping publish');
  //     return resolve({ sent: false, topic, payload });
  //   }
  //   client.publish(topic, JSON.stringify(payload), { qos }, (err) => {
  //     if (err) { logger.error('MQTT publish error', err); return reject(err); }
  //     logger.debug(`[MQTT] Published to "${topic}"`);
  //     resolve({ sent: true, topic, payload });
  //   });
  // });

  logger.warn('[MQTT] MQTT_ENABLED=true but client not wired yet. Set up Phase 5 integration.');
  return { sent: false, topic, payload };
};

// ── Public API ────────────────────────────────────────────────

/**
 * Light up a single shelf location LED (Pick-to-Light).
 * @param {string} locationCode - e.g. "A-01-03"
 * @param {'GREEN'|'RED'|'BLUE'|'WHITE'} color
 * @param {number} quantity - Quantity to pick
 * @param {string} sessionId
 * @param {string} taskId
 */
export const mqttBoundary = {
  lightLocation: async (locationCode, color, quantity, sessionId, taskId) => {
    return publish(MQTT_TOPICS.LED_COMMAND, {
      locationCode,
      command: 'ON',
      color,
      quantity,
      sessionId,
      taskId,
    }, MQTT_QOS.LED_COMMAND);
  },

  /**
   * Turn off a single shelf location LED.
   * @param {string} locationCode
   * @param {string} taskId
   */
  clearLocation: async (locationCode, taskId) => {
    return publish(MQTT_TOPICS.LED_COMMAND, {
      locationCode,
      command: 'OFF',
      color: 'OFF',
      quantity: 0,
      taskId,
    }, MQTT_QOS.LED_COMMAND);
  },

  /**
   * Light up all locations for a picking session at once.
   * @param {Array<{ locationCode:string, quantity:number, taskId:string }>} tasks
   * @param {string} sessionId
   */
  lightPickingSession: async (tasks, sessionId) => {
    const results = [];
    for (const task of tasks) {
      const result = await publish(MQTT_TOPICS.LED_COMMAND, {
        locationCode: task.locationCode,
        command: 'ON',
        color: 'GREEN',
        quantity: task.quantity,
        sessionId,
        taskId: task.taskId,
      }, MQTT_QOS.LED_COMMAND);
      results.push(result);
    }
    return results;
  },

  /**
   * Turn off all LEDs for a completed/abandoned session.
   * @param {string} sessionId
   */
  clearSession: async (sessionId) => {
    return publish(MQTT_TOPICS.LED_CLEAR_ALL, { sessionId }, MQTT_QOS.LED_COMMAND);
  },
};
