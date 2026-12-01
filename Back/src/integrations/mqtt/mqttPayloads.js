// ============================================================
//  MQTT Payload Contracts
//  ⚠️  TO BE CONFIRMED WITH AHMED ABIDA before Phase 5
//
//  These are proposed payload schemas. Ahmed must confirm
//  the exact field names and formats his ESP32 firmware uses.
// ============================================================

/**
 * Payload published to LED_COMMAND topic.
 * Instructs an ESP32 to light or turn off a shelf location's LED.
 *
 * @typedef {Object} LedCommandPayload
 * @property {string}  locationCode  - e.g. "A-01-03"
 * @property {'ON'|'OFF'} command    - LED state
 * @property {'GREEN'|'RED'|'BLUE'|'WHITE'|'OFF'} color
 * @property {number}  quantity      - Quantity to pick (displayed on LED unit)
 * @property {string}  sessionId     - Picking session ID
 * @property {string}  taskId        - Picking task ID
 */

/**
 * Payload published to LED_CLEAR_ALL topic.
 *
 * @typedef {Object} LedClearAllPayload
 * @property {string} sessionId
 */

/**
 * Payload received from RFID_SCAN topic.
 * Sent by ESP32 when a tag is scanned.
 *
 * @typedef {Object} RfidScanPayload
 * @property {string} deviceId      - ESP32 device identifier, e.g. "esp32-node-01"
 * @property {string} rfidTagId     - Scanned tag UID, e.g. "AA:BB:CC:DD"
 * @property {string} locationCode  - Location where scan happened, e.g. "A-01-03"
 * @property {string} timestamp     - ISO 8601 timestamp from device
 */

/**
 * Payload received from RFID_WORKER topic.
 * Sent by ESP32 when a worker scans their badge.
 *
 * @typedef {Object} RfidWorkerPayload
 * @property {string} deviceId
 * @property {string} rfidTagId   - Worker's badge UID
 * @property {string} timestamp
 */

/**
 * Payload received from LED_ACK topic.
 * ESP32 acknowledges receipt of an LED command.
 *
 * @typedef {Object} LedAckPayload
 * @property {string} deviceId
 * @property {string} locationCode
 * @property {string} taskId
 * @property {'SUCCESS'|'FAILED'} status
 */

/**
 * Payload received from DEVICE_STATUS topic.
 *
 * @typedef {Object} DeviceStatusPayload
 * @property {string} deviceId
 * @property {'ONLINE'|'OFFLINE'} status
 * @property {number} uptime       - Seconds since boot
 * @property {string} timestamp
 */

// Export type documentation for use in JSDoc
export const MqttPayloads = {
  LedCommandPayload: null,
  RfidScanPayload: null,
  RfidWorkerPayload: null,
  LedAckPayload: null,
  DeviceStatusPayload: null,
};
