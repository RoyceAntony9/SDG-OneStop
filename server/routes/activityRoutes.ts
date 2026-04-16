import { Router } from 'express';
import { createActivity, getActivities, getActivity, closeActivity } from '../controllers/activityController';
import { authenticateToken, isAdmin } from '../middleware/auth';

const router = Router();

router.get('/', getActivities as any);
router.get('/:id', getActivity as any);
router.post('/', authenticateToken, isAdmin, createActivity as any);
router.patch('/:id/close', authenticateToken, isAdmin, closeActivity as any);

export default router;
