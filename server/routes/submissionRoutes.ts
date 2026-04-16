import { Router } from 'express';
import { createSubmission, getUserSubmissions, getSubmission, reviewSubmission, getAllSubmissions } from '../controllers/submissionController';
import { authenticateToken, isAdmin } from '../middleware/auth';
import { uploadImage } from '../middleware/upload';

const router = Router();

router.post('/', authenticateToken, uploadImage.single('image'), createSubmission as any);
router.get('/', authenticateToken, getUserSubmissions as any);
router.get('/all', authenticateToken, isAdmin, getAllSubmissions as any);
router.get('/:id', authenticateToken, getSubmission as any);
router.patch('/:id/review', authenticateToken, isAdmin, reviewSubmission as any);

export default router;
