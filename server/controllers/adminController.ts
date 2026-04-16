import { Request, Response } from 'express';
import { db } from '../db';
import { submissions, activities, users } from '../../shared/schema';
import { eq, desc, sql, count } from 'drizzle-orm';

export const getAdminStats = async (_req: Request, res: Response) => {
  const [totalSubmissions] = await db.select({ count: count() }).from(submissions);
  const [pendingSubmissions] = await db.select({ count: count() }).from(submissions).where(eq(submissions.status, 'pending'));
  const [approvedSubmissions] = await db.select({ count: count() }).from(submissions).where(eq(submissions.status, 'approved'));
  const [rejectedSubmissions] = await db.select({ count: count() }).from(submissions).where(eq(submissions.status, 'rejected'));
  const [totalActivities] = await db.select({ count: count() }).from(activities);
  const [totalUsers] = await db.select({ count: count() }).from(users);

  res.json({
    totalSubmissions: totalSubmissions.count,
    pendingSubmissions: pendingSubmissions.count,
    approvedSubmissions: approvedSubmissions.count,
    rejectedSubmissions: rejectedSubmissions.count,
    totalActivities: totalActivities.count,
    totalUsers: totalUsers.count,
  });
};

export const getAdminUsers = async (_req: Request, res: Response) => {
  const userList = await db.select({
    id: users.id,
    email: users.email,
    firstName: users.firstName,
    lastName: users.lastName,
    role: users.role,
    trustScore: users.trustScore,
    totalPoints: users.totalPoints,
    createdAt: users.createdAt,
  }).from(users).orderBy(desc(users.createdAt));
  res.json(userList);
};
