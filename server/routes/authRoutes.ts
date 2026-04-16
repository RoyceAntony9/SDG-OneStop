import { Router } from 'express';
import { register, login, logout, getMe } from '../controllers/authController';
import { authenticateToken } from '../middleware/auth';

const router = Router();

router.post('/register', register);
router.post('/login', login);
router.post('/logout', logout);
router.get('/me', authenticateToken, getMe as any);

// Keeping /api/auth/user compatible with the old app temporarily if needed
router.get('/user', authenticateToken, getMe as any);

export default router;
