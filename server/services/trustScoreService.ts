import { db } from '../db';
import { users, submissions } from '../../shared/schema';
import { eq, desc, sql } from 'drizzle-orm';

/**
 * Trust Score System
 * - Approved submission:  +10
 * - Rejected submission:  -5
 * - Geo-valid bonus:      +3
 * - Consistency bonus (3+ consecutive approved): +5
 * - Score clamped to 0-100
 */

async function getConsecutiveApprovals(userId: string): Promise<number> {
  // Get user's last 3 submissions ordered by timestamp
  const recentSubs = await db.select({ status: submissions.status })
    .from(submissions)
    .where(eq(submissions.userId, userId))
    .orderBy(desc(submissions.timestamp))
    .limit(3);

  let consecutive = 0;
  for (const sub of recentSubs) {
    if (sub.status === 'approved') {
      consecutive++;
    } else {
      break;
    }
  }
  return consecutive;
}

export async function updateTrustScore(
  userId: string,
  action: 'approved' | 'rejected',
  geoValid: boolean = false
): Promise<number> {
  const [user] = await db.select().from(users).where(eq(users.id, userId));
  if (!user) return 0;

  let delta = 0;

  if (action === 'approved') {
    delta += 10;
    if (geoValid) {
      delta += 3;
    }
    // Consistency bonus: 3+ consecutive approvals
    const consecutive = await getConsecutiveApprovals(userId);
    if (consecutive >= 3) {
      delta += 5;
    }
  } else if (action === 'rejected') {
    delta -= 5;
  }

  const newScore = Math.max(0, Math.min(100, user.trustScore + delta));

  await db.update(users)
    .set({ trustScore: newScore, updatedAt: new Date() })
    .where(eq(users.id, userId));

  return newScore;
}

export async function addPoints(userId: string, points: number): Promise<void> {
  const [user] = await db.select().from(users).where(eq(users.id, userId));
  if (!user) return;

  await db.update(users)
    .set({ totalPoints: user.totalPoints + points, updatedAt: new Date() })
    .where(eq(users.id, userId));
}
