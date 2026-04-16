import { Request, Response } from 'express';
import { db } from '../db';
import { activities } from '../../shared/schema';
import { eq, desc } from 'drizzle-orm';
import { generateActivityQR } from '../services/qrService';
import { z } from 'zod';

const createActivitySchema = z.object({
  title: z.string().min(3),
  description: z.string().min(10),
  lat: z.string().or(z.number()).transform(String),
  lng: z.string().or(z.number()).transform(String),
  radius: z.number().int().min(50).max(10000).default(200),
  date: z.string().transform(v => new Date(v)),
  sdgGoal: z.number().int().min(1).max(17),
});

export const createActivity = async (req: any, res: Response) => {
  try {
    const input = createActivitySchema.parse(req.body);
    
    const [activity] = await db.insert(activities).values({
      ...input,
      createdBy: req.user.id,
    }).returning();

    // Generate QR code
    const qrCodeUrl = await generateActivityQR(activity.id);
    const [updated] = await db.update(activities)
      .set({ qrCodeUrl })
      .where(eq(activities.id, activity.id))
      .returning();

    res.status(201).json(updated);
  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ message: err.errors[0].message });
    }
    console.error('Create activity error:', err);
    res.status(500).json({ message: 'Internal error' });
  }
};

export const getActivities = async (_req: Request, res: Response) => {
  const list = await db.select().from(activities).orderBy(desc(activities.createdAt));
  res.json(list);
};

export const getActivity = async (req: Request, res: Response) => {
  const [activity] = await db.select().from(activities).where(eq(activities.id, Number(req.params.id)));
  if (!activity) return res.status(404).json({ message: 'Activity not found' });
  res.json(activity);
};

export const closeActivity = async (req: any, res: Response) => {
  const [updated] = await db.update(activities)
    .set({ status: 'closed' })
    .where(eq(activities.id, Number(req.params.id)))
    .returning();
  if (!updated) return res.status(404).json({ message: 'Activity not found' });
  res.json(updated);
};
