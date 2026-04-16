import { Router } from 'express';
import { getUserCertificates, getCertificate, downloadCertificate, verifyCertificate } from '../controllers/certificateController';
import { authenticateToken } from '../middleware/auth';

const router = Router();

router.get('/', authenticateToken, getUserCertificates as any);
router.get('/:id', authenticateToken, getCertificate as any);
router.get('/:id/download', authenticateToken, downloadCertificate as any);
router.get('/:certId/verify', verifyCertificate as any); // Public endpoint

export default router;
