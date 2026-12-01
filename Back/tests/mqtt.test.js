import test from 'node:test';
import assert from 'node:assert/strict';
import { mqttBoundary } from '../src/integrations/mqtt/mqttBoundary.js';
import { MQTT_TOPICS } from '../src/integrations/mqtt/mqttTopics.js';

test('MQTT topic constants exist and follow warehouse schema', () => {
  assert.equal(MQTT_TOPICS.LED_COMMAND, 'warehouse/picking/led/command');
  assert.equal(MQTT_TOPICS.LED_CLEAR_ALL, 'warehouse/picking/led/clear-all');
  assert.equal(MQTT_TOPICS.RFID_SCAN, 'warehouse/rfid/scan');
  assert.equal(MQTT_TOPICS.RFID_WORKER, 'warehouse/rfid/scan/worker');
  assert.equal(MQTT_TOPICS.LED_ACK, 'warehouse/picking/led/ack');
  assert.equal(MQTT_TOPICS.DEVICE_STATUS, 'warehouse/system/status');
});

test('MQTT boundary stub handles Pick-to-Light commands safely without active broker', async () => {
  // lightLocation
  const res1 = await mqttBoundary.lightLocation('A-01-03', 'GREEN', 5, 'sess-1', 'task-1');
  assert.equal(res1.sent, false);
  assert.equal(res1.topic, MQTT_TOPICS.LED_COMMAND);
  assert.equal(res1.payload.locationCode, 'A-01-03');
  assert.equal(res1.payload.command, 'ON');

  // clearLocation
  const res2 = await mqttBoundary.clearLocation('A-01-03', 'task-1');
  assert.equal(res2.sent, false);
  assert.equal(res2.payload.command, 'OFF');

  // lightPickingSession
  const tasks = [
    { locationCode: 'A-01-01', quantity: 2, taskId: 't1' },
    { locationCode: 'A-01-02', quantity: 3, taskId: 't2' },
  ];
  const res3 = await mqttBoundary.lightPickingSession(tasks, 'sess-1');
  assert.equal(res3.length, 2);

  // clearSession
  const res4 = await mqttBoundary.clearSession('sess-1');
  assert.equal(res4.sent, false);
  assert.equal(res4.topic, MQTT_TOPICS.LED_CLEAR_ALL);
});
