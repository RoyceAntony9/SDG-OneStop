import { Request, Response } from 'express';
import { db } from '../db';
import { submissions, feedLikes } from '../../shared/schema';
import { eq, desc, and, sql } from 'drizzle-orm';

export const getFeed = async (req: Request, res: Response) => {
  const page = Number(req.query.page) || 1;
  const limit = Math.min(Number(req.query.limit) || 20, 50);
  const offset = (page - 1) * limit;

  const feed = await db.select().from(submissions)
    .where(eq(submissions.status, 'approved'))
    .orderBy(desc(submissions.timestamp))
    .limit(limit)
    .offset(offset);

  res.json({ items: feed, page, limit });
};

export const likeSubmission = async (req: any, res: Response) => {
  try {
    const submissionId = Number(req.params.id);
    const userId = req.user.id;

    // Check if already liked
    const existing = await db.select().from(feedLikes)
      .where(and(
        eq(feedLikes.submissionId, submissionId),
        eq(feedLikes.userId, userId)
      ));

    if (existing.length > 0) {
      // Unlike
      await db.delete(feedLikes).where(
        and(
          eq(feedLikes.submissionId, submissionId),
          eq(feedLikes.userId, userId)
        )
      );
      return res.json({ liked: false });
    }

    // Like
    await db.insert(feedLikes).values({ submissionId, userId });
    res.json({ liked: true });
  } catch (err) {
    console.error('Like error:', err);
    res.status(500).json({ message: 'Internal error' });
  }
};
