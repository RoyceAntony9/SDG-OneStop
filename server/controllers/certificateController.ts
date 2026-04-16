import { Request, Response } from 'express';
import { db } from '../db';
import { certificates } from '../../shared/schema';
import { eq, desc } from 'drizzle-orm';
import path from 'path';
import fs from 'fs';

export const getUserCertificates = async (req: any, res: Response) => {
  const list = await db.select().from(certificates)
    .where(eq(certificates.userId, req.user.id))
    .orderBy(desc(certificates.issuedAt));
  res.json(list);
};

export const getCertificate = async (req: Request, res: Response) => {
  const [cert] = await db.select().from(certificates).where(eq(certificates.id, Number(req.params.id)));
  if (!cert) return res.status(404).json({ message: 'Certificate not found' });
  res.json(cert);
};

export const downloadCertificate = async (req: Request, res: Response) => {
  const [cert] = await db.select().from(certificates).where(eq(certificates.id, Number(req.params.id)));
  if (!cert) return res.status(404).json({ message: 'Certificate not found' });

  // certificateUrl is like /uploads/certificates/cert-xxx.pdf
  // Resolve relative to project root
  const relativePath = cert.certificateUrl.replace(/^\//, '');
  const filepath = path.resolve(process.cwd(), relativePath);
  if (!fs.existsSync(filepath)) {
    return res.status(404).json({ message: 'Certificate file not found' });
  }

  res.download(filepath);
};

export const verifyCertificate = async (req: Request, res: Response) => {
  const certId = req.params.certId;
  let cert;

  // Try numeric ID first
  if (!isNaN(Number(certId))) {
    [cert] = await db.select().from(certificates).where(eq(certificates.id, Number(certId)));
  }

  // If not found by ID, try by certificateHash
  if (!cert) {
    const { sql } = await import('drizzle-orm');
    const results = await db.select().from(certificates)
      .where(sql`${certificates.certificateHash} = ${certId}`);
    cert = results[0];
  }

  if (!cert) {
    return res.status(404).json({ valid: false, message: 'Certificate not found' });
  }

  res.json({
    valid: true,
    certificate: {
      id: cert.id,
      userId: cert.userId,
      activityId: cert.activityId,
      issuedAt: cert.issuedAt,
      hash: cert.certificateHash,
    },
  });
};
