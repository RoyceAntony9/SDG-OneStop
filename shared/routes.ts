import { z } from 'zod';
import {
  insertProjectSchema, insertCollabSchema, insertUserProfileSchema,
  projects, userProfiles, collaborationRequests,
  type CreateProjectRequest, type CreateCollabRequest, type UpdateCollabRequest, type UserProfile,
  type UserIdentity, type UserScore, type Mission, type Skill, type WeeklyChallenge, type UserStreak,
} from './schema';

export type {
  CreateProjectRequest, CreateCollabRequest, UpdateCollabRequest, UserProfile,
  UserIdentity, UserScore, Mission, Skill, WeeklyChallenge, UserStreak,
};

export const errorSchemas = {
  validation: z.object({ message: z.string(), field: z.string().optional() }),
  notFound: z.object({ message: z.string() }),
  internal: z.object({ message: z.string() }),
};

export const api = {
  projects: {
    list: {
      method: 'GET' as const,
      path: '/api/projects' as const,
      input: z.object({ sdg: z.coerce.number().optional() }).optional(),
      responses: { 200: z.array(z.custom<typeof projects.$inferSelect>()) },
    },
    get: {
      method: 'GET' as const,
      path: '/api/projects/:id' as const,
      responses: {
        200: z.custom<typeof projects.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/projects' as const,
      input: insertProjectSchema,
      responses: {
        201: z.custom<typeof projects.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    upvote: {
      method: 'POST' as const,
      path: '/api/projects/:id/upvote' as const,
      responses: {
        200: z.custom<typeof projects.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
  },
  collaborations: {
    list: {
      method: 'GET' as const,
      path: '/api/collaborations' as const,
      responses: { 200: z.array(z.custom<typeof collaborationRequests.$inferSelect>()) },
    },
    create: {
      method: 'POST' as const,
      path: '/api/collaborations' as const,
      input: insertCollabSchema,
      responses: {
        201: z.custom<typeof collaborationRequests.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    update: {
      method: 'PATCH' as const,
      path: '/api/collaborations/:id' as const,
      input: z.object({ status: z.enum(['accepted', 'rejected']) }),
      responses: {
        200: z.custom<typeof collaborationRequests.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
  },
  profile: {
    get: {
      method: 'GET' as const,
      path: '/api/profile' as const,
      responses: { 200: z.custom<typeof userProfiles.$inferSelect>() },
    },
    update: {
      method: 'POST' as const,
      path: '/api/profile' as const,
      input: insertUserProfileSchema,
      responses: {
        200: z.custom<typeof userProfiles.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
  },
  gamification: {
    getLeaderboard: {
      method: 'GET' as const,
      path: '/api/leaderboard' as const,
      responses: { 200: z.array(z.custom<typeof userProfiles.$inferSelect>()) },
    },
  },
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
