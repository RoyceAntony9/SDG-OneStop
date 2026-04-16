import { Request, Response } from 'express';
import { db } from '../db';
import { submissions, activities, certificates, users } from '../../shared/schema';
import { eq, desc, and } from 'drizzle-orm';
import { isWithinRadius, haversineDistance } from '../services/geoService';
import { validateImage } from '../services/imageService';
import { generateCertificate } from '../services/certificateService';
import { updateTrustScore, addPoints } from '../services/trustScoreService';
import crypto from 'crypto';

export const createSubmission = async (req: any, res: Response) => {
  try {
    const { activityId, geoLat, geoLng } = req.body;
    const userId = req.user.id;

    if (!req.file) {
      return res.status(400).json({ message: 'Image file is required' });
    }

    if (!activityId) {
      return res.status(400).json({ message: 'Activity ID is required' });
    }

    // Fetch activity
    const [activity] = await db.select().from(activities).where(eq(activities.id, Number(activityId)));
    if (!activity) {
      return res.status(404).json({ message: 'Activity not found' });
    }

    if (activity.status !== 'active') {
      return res.status(400).json({ message: 'Activity is closed' });
    }

    // Geo validation - optional for simplified flow
    let geoValid = false;
    if (geoLat && geoLng && activity.lat && activity.lng) {
      const distance = haversineDistance(
        Number(geoLat), Number(geoLng),
        Number(activity.lat), Number(activity.lng)
      );
      geoValid = distance <= activity.radius;
    }

    // AI image validation
    const imageResult = await validateImage(req.file.path);
    const aiScore = imageResult.score;

    const imageUrl = `/uploads/images/${req.file.filename}`;

    const [submission] = await db.insert(submissions).values({
      userId,
      activityId: Number(activityId),
      imageUrl,
      geoLat: geoLat ? String(geoLat) : null,
      geoLng: geoLng ? String(geoLng) : null,
      aiScore,
      geoValid,
      status: 'pending',
    }).returning();

    res.status(201).json(submission);
  } catch (err) {
    console.error('Create submission error:', err);
    res.status(500).json({ message: 'Internal error' });
  }
};

export const getUserSubmissions = async (req: any, res: Response) => {
  const list = await db.select().from(submissions)
    .where(eq(submissions.userId, req.user.id))
    .orderBy(desc(submissions.timestamp));
  res.json(list);
};

export const getSubmission = async (req: Request, res: Response) => {
  const [submission] = await db.select().from(submissions).where(eq(submissions.id, Number(req.params.id)));
  if (!submission) return res.status(404).json({ message: 'Submission not found' });
  res.json(submission);
};

export const reviewSubmission = async (req: any, res: Response) => {
  try {
    const { status } = req.body; // 'approved' or 'rejected'
    if (!['approved', 'rejected'].includes(status)) {
      return res.status(400).json({ message: 'Status must be approved or rejected' });
    }

    const [submission] = await db.select().from(submissions).where(eq(submissions.id, Number(req.params.id)));
    if (!submission) return res.status(404).json({ message: 'Submission not found' });

    const [updated] = await db.update(submissions)
      .set({ status })
      .where(eq(submissions.id, Number(req.params.id)))
      .returning();

    // Update trust score
    await updateTrustScore(submission.userId, status as 'approved' | 'rejected', submission.geoValid || false);

    // If approved, generate certificate and add points
    if (status === 'approved') {
      await addPoints(submission.userId, 100);

      const [activity] = await db.select().from(activities).where(eq(activities.id, submission.activityId));
      const [user] = await db.select().from(users).where(eq(users.id, submission.userId));

      if (activity && user) {
        const certId = crypto.randomUUID();
        const certData = await generateCertificate({
          userName: `${user.firstName || ''} ${user.lastName || ''}`.trim() || user.email,
          activityTitle: activity.title,
          date: new Date(),
          certificateId: certId,
          activityId: activity.id,
        });

        await db.insert(certificates).values({
          userId: submission.userId,
          activityId: submission.activityId,
          submissionId: submission.id,
          certificateUrl: certData.url,
          certificateHash: certData.hash,
        });
      }
    }

    res.json(updated);
  } catch (err) {
    console.error('Review submission error:', err);
    res.status(500).json({ message: 'Internal error' });
  }
};

export const getAllSubmissions = async (req: Request, res: Response) => {
  const status = req.query.status as string | undefined;
  let query = db.select().from(submissions).orderBy(desc(submissions.timestamp));
  if (status) {
    const list = await db.select().from(submissions)
      .where(eq(submissions.status, status))
      .orderBy(desc(submissions.timestamp));
    return res.json(list);
  }
  const list = await query;
  res.json(list);
};
