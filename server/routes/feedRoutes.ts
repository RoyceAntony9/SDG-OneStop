import { Router } from 'express';
import { getFeed, likeSubmission } from '../controllers/feedController';
import { authenticateToken, optionalAuth } from '../middleware/auth';

const router = Router();

router.get('/', optionalAuth, getFeed as any);
router.post('/:id/like', authenticateToken, likeSubmission as any);

export default router;
