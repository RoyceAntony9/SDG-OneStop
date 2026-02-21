import { pgTable, text, serial, integer, timestamp, varchar } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { users } from "./models/auth";

export * from "./models/auth";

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

// Relations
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

// Insert schemas
export const insertUserProfileSchema = createInsertSchema(userProfiles).omit({ id: true, points: true, badges: true });
export const insertProjectSchema = createInsertSchema(projects).omit({ id: true, authorId: true, upvotes: true, createdAt: true, status: true });
export const insertCollabSchema = createInsertSchema(collaborationRequests).omit({ id: true, requesterId: true, status: true, createdAt: true });

// Explicit API Contract Types
export type UserProfile = typeof userProfiles.$inferSelect;
export type Project = typeof projects.$inferSelect;
export type CollabRequest = typeof collaborationRequests.$inferSelect;

export type CreateProjectRequest = z.infer<typeof insertProjectSchema>;
export type UpdateProjectRequest = Partial<CreateProjectRequest>;

export type CreateCollabRequest = z.infer<typeof insertCollabSchema>;
export type UpdateCollabRequest = { status: 'accepted' | 'rejected' };
