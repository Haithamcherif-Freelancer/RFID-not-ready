import { successResponse } from '../../utils/response.js';
import { nfcService } from './nfc.service.js';

export const workerScan = async (req, res, next) => {
  try {
    const result = await nfcService.workerScan(req.body.nfc_uid);
    return successResponse(res, result);
  } catch (err) { next(err); }
};

export const simulateWorkerScan = async (req, res, next) => {
  try {
    const result = await nfcService.simulateWorkerScan(req.params.userId);
    return successResponse(res, result);
  } catch (err) { next(err); }
};

export const forceCheckIn = async (req, res, next) => {
  try {
    const result = await nfcService.forceCheckIn(req.params.userId, req.user.sub, req.user.role);
    return successResponse(res, result);
  } catch (err) { next(err); }
};

export const zoneScan = async (req, res, next) => {
  try {
    const result = await nfcService.zoneScan(req.body.nfc_uid, req.body.order_id, req.user.sub);
    return successResponse(res, result);
  } catch (err) { next(err); }
};

export const simulateZoneScan = async (req, res, next) => {
  try {
    const { zone_nfc_uid, order_id } = req.body;
    const result = await nfcService.zoneScan(zone_nfc_uid, order_id, req.user.sub);
    return successResponse(res, result);
  } catch (err) { next(err); }
};

export const getAttendanceLogs = async (req, res, next) => {
  try {
    const logs = await nfcService.getAttendanceLogs({ userId: req.query.user_id, limit: Number(req.query.limit) || 100 });
    return successResponse(res, logs);
  } catch (err) { next(err); }
};

export const getAuditLogs = async (req, res, next) => {
  try {
    const logs = await nfcService.getAuditLogs({ search: req.query.search, action: req.query.action, limit: Number(req.query.limit) || 200 });
    return successResponse(res, logs);
  } catch (err) { next(err); }
};
