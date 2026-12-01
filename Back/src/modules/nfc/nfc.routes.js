import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate.js';
import { authorize } from '../../middleware/authorize.js';
import * as nfcController from './nfc.controller.js';

const router = Router();

// Worker scans badge at entrance (or simulates it)
router.post('/worker-scan',   authenticate, nfcController.workerScan);
// Simulate: POST /nfc/simulate/worker/:userId
router.post('/simulate/worker/:userId', authenticate, nfcController.simulateWorkerScan);
// Admin / Chef force a check-in
router.post('/force-checkin/:userId', authenticate, authorize(['ADMIN', 'CHEF', 'MANAGER']), nfcController.forceCheckIn);
// Worker scans Zone de Sortie NFC to complete an order
router.post('/zone-scan', authenticate, nfcController.zoneScan);
// Simulate zone scan for demo
router.post('/simulate/zone', authenticate, nfcController.simulateZoneScan);

// Logs (admin/chef only)
router.get('/attendance', authenticate, authorize(['ADMIN', 'CHEF', 'MANAGER']), nfcController.getAttendanceLogs);
router.get('/audit',      authenticate, authorize(['ADMIN', 'CHEF', 'MANAGER']), nfcController.getAuditLogs);

export { router as nfcRouter };
