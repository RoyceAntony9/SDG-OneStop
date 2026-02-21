import { db } from "./db";
import {
  userProfiles, projects, collaborationRequests, bookmarks,
  type Project, type CreateProjectRequest, type UserProfile
} from "@shared/schema";
import { eq, desc, arrayContains } from "drizzle-orm";

export interface IStorage {
  // Profiles
  getUserProfile(userId: string): Promise<UserProfile | undefined>;
  upsertUserProfile(profile: any): Promise<UserProfile>;
  getLeaderboard(): Promise<UserProfile[]>;
  
  // Projects
  getProjects(sdg?: number): Promise<Project[]>;
  getProject(id: number): Promise<Project | undefined>;
  createProject(authorId: string, project: CreateProjectRequest): Promise<Project>;
  upvoteProject(id: number): Promise<Project>;
  
  // Collabs
  getCollaborationsForUser(userId: string): Promise<any[]>;
  createCollaboration(requesterId: string, collab: any): Promise<any>;
  updateCollaboration(id: number, status: string): Promise<any>;
}

export class DatabaseStorage implements IStorage {
  async getUserProfile(userId: string) {
    const [profile] = await db.select().from(userProfiles).where(eq(userProfiles.userId, userId));
    return profile;
  }
  async upsertUserProfile(profile: any) {
    const existing = await this.getUserProfile(profile.userId);
    if (existing) {
      const [updated] = await db.update(userProfiles).set(profile).where(eq(userProfiles.userId, profile.userId)).returning();
      return updated;
    }
    const [created] = await db.insert(userProfiles).values(profile).returning();
    return created;
  }
  async getLeaderboard() {
    return await db.select().from(userProfiles).orderBy(desc(userProfiles.points)).limit(10);
  }
  
  async getProjects(sdg?: number) {
    if (sdg) {
      return await db.select().from(projects).where(arrayContains(projects.sdgs, [sdg])).orderBy(desc(projects.createdAt));
    }
    return await db.select().from(projects).orderBy(desc(projects.createdAt));
  }
  async getProject(id: number) {
    const [project] = await db.select().from(projects).where(eq(projects.id, id));
    return project;
  }
  async createProject(authorId: string, project: CreateProjectRequest) {
    const [created] = await db.insert(projects).values({ ...project, authorId }).returning();
    return created;
  }
  async upvoteProject(id: number) {
    const project = await this.getProject(id);
    if (!project) throw new Error("Project not found");
    const [updated] = await db.update(projects).set({ upvotes: project.upvotes + 1 }).where(eq(projects.id, id)).returning();
    return updated;
  }
  
  async getCollaborationsForUser(userId: string) {
    return await db.select().from(collaborationRequests).where(eq(collaborationRequests.requesterId, userId));
  }
  async createCollaboration(requesterId: string, collab: any) {
    const [created] = await db.insert(collaborationRequests).values({ ...collab, requesterId }).returning();
    return created;
  }
  async updateCollaboration(id: number, status: 'accepted'|'rejected') {
    const [updated] = await db.update(collaborationRequests).set({ status }).where(eq(collaborationRequests.id, id)).returning();
    return updated;
  }
}

export const storage = new DatabaseStorage();
