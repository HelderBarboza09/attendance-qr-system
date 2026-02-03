import { Router } from 'express';
import { AttendanceController } from '../controllers/attendanceController.js';
import { verifyToken, requireRole } from '../middleware/auth.js';
import { qrScanLimiter } from '../middleware/rateLimiter.js';

const router = Router();

/**
 * POST /api/attendance/scan
 * Scan QR code and record attendance (students)
 */
router.post('/scan', verifyToken, requireRole('student'), qrScanLimiter, AttendanceController.scanQRCode);

/**
 * GET /api/attendance/:sessionId
 * Get session attendance summary (professors only)
 */
router.get('/:sessionId', verifyToken, requireRole('professor'), AttendanceController.getSessionAttendance);

/**
 * GET /api/attendance/:sessionId/export
 * Export session attendance as Excel (professors only)
 */
router.get('/:sessionId/export', verifyToken, requireRole('professor'), AttendanceController.exportSessionAttendance);

/**
 * GET /api/attendance/history/:studentId
 * Get student's attendance history
 */
router.get('/history/:studentId', verifyToken, AttendanceController.getStudentHistory);

export default router;
