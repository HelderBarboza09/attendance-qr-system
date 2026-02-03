import { Router } from 'express';
import { AuthController } from '../controllers/authController.js';
import { verifyToken } from '../middleware/auth.js';

const router = Router();

/**
 * POST /api/auth/verify
 * Verify token and return user info
 */
router.post('/verify', verifyToken, AuthController.verifyToken);

/**
 * POST /api/auth/register
 * Register or update user after login
 */
router.post('/register', verifyToken, AuthController.registerUser);

/**
 * POST /api/auth/logout
 * Logout user (invalidate tokens)
 */
router.post('/logout', verifyToken, AuthController.logout);

export default router;
