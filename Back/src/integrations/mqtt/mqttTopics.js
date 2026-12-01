// ============================================================
//  MQTT Topic Constants
//  ⚠️  TO BE CONFIRMED WITH AHMED ABIDA before Phase 5
//
//  These are PROPOSED topic names only.
//  Ahmed must validate and confirm all topic strings,
//  QoS levels, and retained message settings.
//
//  See README.md → "MQTT Integration" for full details.
// ============================================================

export const MQTT_TOPICS = {
  // ── Publish (Backend → ESP32) ──────────────────────────────
  /** Command to control a Pick-to-Light LED at a shelf location */
  LED_COMMAND:    'warehouse/picking/led/command',

  /** Broadcast: turn off all LEDs in a session */
  LED_CLEAR_ALL:  'warehouse/picking/led/clear-all',

  // ── Subscribe (ESP32 → Backend) ───────────────────────────
  /** Worker RFID badge or product scan event */
  RFID_SCAN:      'warehouse/rfid/scan',

  /** Worker badge scan specifically (for worker identification) */
  RFID_WORKER:    'warehouse/rfid/scan/worker',

  /** LED command acknowledgement from ESP32 */
  LED_ACK:        'warehouse/picking/led/ack',

  /** ESP32 device heartbeat / health status */
  DEVICE_STATUS:  'warehouse/system/status',
};

// ── QoS Levels (to confirm with Ahmed) ───────────────────────
export const MQTT_QOS = {
  LED_COMMAND:   1, // At least once — important command
  RFID_SCAN:     1, // At least once — must not miss scans
  DEVICE_STATUS: 0, // Fire and forget — health pings
};
