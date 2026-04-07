import { pgTable, text, serial, integer, timestamp, varchar, boolean } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { users } from "./models/auth";

export * from "./models/auth";

// ========================
// EXISTING TABLES
// ========================

export const userProfiles = pgTable("user_profiles", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull(),
  role: text("role").notNull(), // 'student', 'government', 'public'
  points: integer("points").notNull().default(0),
  badges: text("badges").array().notNull().default([]), // array of strings
});

export const projects = pgTable("projects", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  sdgs: integer("sdgs").array().notNull(), // array of SDG numbers 1-17
  authorId: varchar("author_id").notNull(),
  location: text("location").notNull(),
  skillsNeeded: text("skills_needed").array().notNull().default([]),
  status: text("status").notNull().default('ongoing'), // ongoing, completed
  upvotes: integer("upvotes").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow(),
});

export const collaborationRequests = pgTable("collaboration_requests", {
  id: serial("id").primaryKey(),
  projectId: integer("project_id").notNull(),
  requesterId: varchar("requester_id").notNull(),
  message: text("message").notNull(),
  status: text("status").notNull().default('pending'), // pending, accepted, rejected
  createdAt: timestamp("created_at").defaultNow(),
});

export const bookmarks = pgTable("bookmarks", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull(),
  projectId: integer("project_id").notNull(),
});

// ========================
// GAMIFICATION TABLES
// ========================

export const userIdentities = pgTable("user_identities", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().unique(),
  primaryIdentity: text("primary_identity").notNull(), // 'Climate Hacker', 'Poverty Slayer', etc.
  level: integer("level").notNull().default(1),
  xp: integer("xp").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow(),
});

export const userScores = pgTable("user_scores", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().unique(),
  impactScore: integer("impact_score").notNull().default(0),
  reputationScore: integer("reputation_score").notNull().default(0),
  influenceScore: integer("influence_score").notNull().default(0),
  lastUpdated: timestamp("last_updated").defaultNow(),
});

export const missions = pgTable("missions", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  sdgGoal: integer("sdg_goal").notNull(),
  location: text("location").notNull(),
  startDate: timestamp("start_date").notNull(),
  endDate: timestamp("end_date").notNull(),
  createdBy: varchar("created_by").notNull(),
  status: text("status").notNull().default('active'), // 'active' | 'completed'
  maxParticipants: integer("max_participants").notNull().default(20),
  rewardXp: integer("reward_xp").notNull().default(100),
});

export const missionParticipants = pgTable("mission_participants", {
  id: serial("id").primaryKey(),
  missionId: integer("mission_id").notNull(),
  userId: varchar("user_id").notNull(),
  role: text("role").notNull().default('member'), // 'leader' | 'member'
  contributionScore: integer("contribution_score").notNull().default(0),
  proofSubmission: text("proof_submission"),
  status: text("status").notNull().default('active'),
  joinedAt: timestamp("joined_at").defaultNow(),
});

export const skills = pgTable("skills", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  category: text("category").notNull(),
  levelRequired: integer("level_required").notNull().default(1),
  description: text("description").notNull(),
  icon: text("icon").notNull().default('🌱'),
  xpReward: integer("xp_reward").notNull().default(50),
});

export const userSkills = pgTable("user_skills", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull(),
  skillId: integer("skill_id").notNull(),
  unlockedAt: timestamp("unlocked_at").defaultNow(),
});

export const weeklyChallenges = pgTable("weekly_challenges", {
  id: serial("id").primaryKey(),
  sdgFocus: integer("sdg_focus").notNull(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  startDate: timestamp("start_date").notNull(),
  endDate: timestamp("end_date").notNull(),
  rewardPoints: integer("reward_points").notNull().default(200),
  status: text("status").notNull().default('active'),
});

export const challengeSubmissions = pgTable("challenge_submissions", {
  id: serial("id").primaryKey(),
  challengeId: integer("challenge_id").notNull(),
  userId: varchar("user_id").notNull(),
  content: text("content").notNull(),
  votes: integer("votes").notNull().default(0),
  submittedAt: timestamp("submitted_at").defaultNow(),
});

export const userStreaks = pgTable("user_streaks", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().unique(),
  currentStreak: integer("current_streak").notNull().default(0),
  longestStreak: integer("longest_streak").notNull().default(0),
  lastActiveDate: timestamp("last_active_date").defaultNow(),
});

// ========================
// RELATIONS
// ========================

export const userProfilesRelations = relations(userProfiles, ({ one }) => ({
  user: one(users, { fields: [userProfiles.userId], references: [users.id] }),
}));

export const projectsRelations = relations(projects, ({ one, many }) => ({
  author: one(users, { fields: [projects.authorId], references: [users.id] }),
  collaborations: many(collaborationRequests),
}));

export const collaborationRelations = relations(collaborationRequests, ({ one }) => ({
  project: one(projects, { fields: [collaborationRequests.projectId], references: [projects.id] }),
  requester: one(users, { fields: [collaborationRequests.requesterId], references: [users.id] }),
}));

export const missionsRelations = relations(missions, ({ many }) => ({
  participants: many(missionParticipants),
}));

export const missionParticipantsRelations = relations(missionParticipants, ({ one }) => ({
  mission: one(missions, { fields: [missionParticipants.missionId], references: [missions.id] }),
}));

export const userSkillsRelations = relations(userSkills, ({ one }) => ({
  skill: one(skills, { fields: [userSkills.skillId], references: [skills.id] }),
}));

// ========================
// INSERT SCHEMAS
// ========================

export const insertUserProfileSchema = createInsertSchema(userProfiles).omit({ id: true, points: true, badges: true });
export const insertProjectSchema = createInsertSchema(projects).omit({ id: true, authorId: true, upvotes: true, createdAt: true, status: true });
export const insertCollabSchema = createInsertSchema(collaborationRequests).omit({ id: true, requesterId: true, status: true, createdAt: true });
export const insertMissionSchema = createInsertSchema(missions).omit({ id: true, createdBy: true, status: true });
export const insertIdentitySchema = createInsertSchema(userIdentities).omit({ id: true, level: true, xp: true, createdAt: true });
export const insertChallengeSubmissionSchema = createInsertSchema(challengeSubmissions).omit({ id: true, userId: true, votes: true, submittedAt: true });

// ========================
// TYPES
// ========================

export type UserProfile = typeof userProfiles.$inferSelect;
export type Project = typeof projects.$inferSelect;
export type CollabRequest = typeof collaborationRequests.$inferSelect;
export type UserIdentity = typeof userIdentities.$inferSelect;
export type UserScore = typeof userScores.$inferSelect;
export type Mission = typeof missions.$inferSelect;
export type MissionParticipant = typeof missionParticipants.$inferSelect;
export type Skill = typeof skills.$inferSelect;
export type UserSkill = typeof userSkills.$inferSelect;
export type WeeklyChallenge = typeof weeklyChallenges.$inferSelect;
export type ChallengeSubmission = typeof challengeSubmissions.$inferSelect;
export type UserStreak = typeof userStreaks.$inferSelect;

export type CreateProjectRequest = z.infer<typeof insertProjectSchema>;
export type UpdateProjectRequest = Partial<CreateProjectRequest>;
export type CreateCollabRequest = z.infer<typeof insertCollabSchema>;
export type UpdateCollabRequest = { status: 'accepted' | 'rejected' };
export type CreateMissionRequest = z.infer<typeof insertMissionSchema>;
export type CreateIdentityRequest = z.infer<typeof insertIdentitySchema>;
