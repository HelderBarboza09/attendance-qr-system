import { Router } from 'express';
import { SessionController } from '../controllers/sessionController.js';
import { verifyToken, requireRole } from '../middleware/auth.js';

const router = Router();

/**
 * POST /api/sessions
 * Create a new attendance session (professors only)
 */
router.post('/', verifyToken, requireRole('professor'), SessionController.createSession);

/**
 * GET /api/sessions/:sessionId
 * Get session details
 */
router.get('/:sessionId', verifyToken, SessionController.getSession);

/**
 * GET /api/sessions/:sessionId/qr
 * Get QR code for current session
 */
router.get('/:sessionId/qr', verifyToken, SessionController.getQRCode);

/**
 * PUT /api/sessions/:sessionId/qr-type
 * Switch QR type (entrada -> saida)
 */
router.put('/:sessionId/qr-type', verifyToken, requireRole('professor'), SessionController.switchQRType);

/**
 * PUT /api/sessions/:sessionId/finalize
 * Finalize session
 */
router.put('/:sessionId/finalize', verifyToken, requireRole('professor'), SessionController.finalizeSession);

/**
 * GET /api/sessions/professor/list
 * Get sessions by professor
 */
router.get('/professor/list', verifyToken, requireRole('professor'), SessionController.getProfessorSessions);

export default router;
