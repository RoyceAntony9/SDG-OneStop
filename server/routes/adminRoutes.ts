import { Router } from 'express';
import { getAdminStats, getAdminUsers } from '../controllers/adminController';
import { getAllSubmissions } from '../controllers/submissionController';
import { authenticateToken, isAdmin } from '../middleware/auth';

const router = Router();

router.get('/stats', authenticateToken, isAdmin, getAdminStats as any);
router.get('/users', authenticateToken, isAdmin, getAdminUsers as any);
router.get('/submissions', authenticateToken, isAdmin, getAllSubmissions as any);

export default router;
