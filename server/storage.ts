import { db } from "./db";
import {
  userProfiles, projects, collaborationRequests, bookmarks,
  userIdentities, userScores, missions, missionParticipants,
  skills, userSkills, weeklyChallenges, challengeSubmissions, userStreaks,
  type Project, type CreateProjectRequest, type UserProfile,
  type UserIdentity, type UserScore, type Mission, type MissionParticipant,
  type Skill, type UserSkill, type WeeklyChallenge, type ChallengeSubmission, type UserStreak,
} from "@shared/schema";
import { eq, desc, arrayContains, and, sql } from "drizzle-orm";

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

  // Identities
  getUserIdentity(userId: string): Promise<UserIdentity | undefined>;
  upsertUserIdentity(userId: string, identity: string): Promise<UserIdentity>;
  addXpToUser(userId: string, xp: number): Promise<UserIdentity>;

  // Scores
  getUserScores(userId: string): Promise<UserScore | undefined>;
  upsertUserScores(userId: string, delta: Partial<Pick<UserScore, 'impactScore'|'reputationScore'|'influenceScore'>>): Promise<UserScore>;
  getLeaderboardByScore(type: 'impact'|'reputation'|'influence'): Promise<(UserScore & { role?: string })[]>;

  // Missions
  getMissions(status?: string): Promise<Mission[]>;
  getMission(id: number): Promise<Mission | undefined>;
  createMission(createdBy: string, mission: any): Promise<Mission>;
  joinMission(missionId: number, userId: string): Promise<MissionParticipant>;
  getMissionParticipants(missionId: number): Promise<MissionParticipant[]>;
  getUserMissions(userId: string): Promise<{ mission: Mission; participant: MissionParticipant }[]>;
  submitMissionProof(missionId: number, userId: string, proof: string): Promise<MissionParticipant>;

  // Skills
  getSkills(): Promise<Skill[]>;
  getUserSkills(userId: string): Promise<(UserSkill & { skill: Skill })[]>;
  unlockSkill(userId: string, skillId: number): Promise<UserSkill>;

  // Challenges
  getWeeklyChallenges(): Promise<WeeklyChallenge[]>;
  getChallengeSubmissions(challengeId: number): Promise<ChallengeSubmission[]>;
  submitChallenge(userId: string, challengeId: number, content: string): Promise<ChallengeSubmission>;
  voteChallengeSubmission(submissionId: number): Promise<ChallengeSubmission>;

  // Streaks
  getUserStreak(userId: string): Promise<UserStreak | undefined>;
  updateStreak(userId: string): Promise<UserStreak>;

  // Matchmaking
  getMatchmaking(userId: string): Promise<{ teammates: UserProfile[]; missions: Mission[] }>;
}

// XP to level calculation (exponential)
export function xpToLevel(xp: number): number {
  if (xp < 100) return 1;
  return Math.floor(Math.log(xp / 100) / Math.log(1.5)) + 2;
}

export function xpForNextLevel(level: number): number {
  if (level === 1) return 100;
  return Math.round(100 * Math.pow(1.5, level - 1));
}

export class DatabaseStorage implements IStorage {
  // =====================
  // PROFILES
  // =====================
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

  // =====================
  // PROJECTS
  // =====================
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

  // =====================
  // COLLABS
  // =====================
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

  // =====================
  // IDENTITIES
  // =====================
  async getUserIdentity(userId: string) {
    const [identity] = await db.select().from(userIdentities).where(eq(userIdentities.userId, userId));
    return identity;
  }
  async upsertUserIdentity(userId: string, primaryIdentity: string) {
    const existing = await this.getUserIdentity(userId);
    if (existing) {
      const [updated] = await db.update(userIdentities).set({ primaryIdentity }).where(eq(userIdentities.userId, userId)).returning();
      return updated;
    }
    const [created] = await db.insert(userIdentities).values({ userId, primaryIdentity, level: 1, xp: 0 }).returning();
    return created;
  }
  async addXpToUser(userId: string, xp: number) {
    const existing = await this.getUserIdentity(userId);
    if (!existing) {
      const [created] = await db.insert(userIdentities).values({ userId, primaryIdentity: 'Climate Hacker', level: 1, xp }).returning();
      return created;
    }
    const newXp = existing.xp + xp;
    const newLevel = xpToLevel(newXp);
    const [updated] = await db.update(userIdentities).set({ xp: newXp, level: newLevel }).where(eq(userIdentities.userId, userId)).returning();
    return updated;
  }

  // =====================
  // SCORES
  // =====================
  async getUserScores(userId: string) {
    const [score] = await db.select().from(userScores).where(eq(userScores.userId, userId));
    return score;
  }
  async upsertUserScores(userId: string, delta: Partial<Pick<UserScore, 'impactScore'|'reputationScore'|'influenceScore'>>) {
    const existing = await this.getUserScores(userId);
    if (!existing) {
      const [created] = await db.insert(userScores).values({
        userId,
        impactScore: delta.impactScore || 0,
        reputationScore: delta.reputationScore || 0,
        influenceScore: delta.influenceScore || 0,
      }).returning();
      return created;
    }
    const updates: any = { lastUpdated: new Date() };
    if (delta.impactScore) updates.impactScore = existing.impactScore + delta.impactScore;
    if (delta.reputationScore) updates.reputationScore = existing.reputationScore + delta.reputationScore;
    if (delta.influenceScore) updates.influenceScore = existing.influenceScore + delta.influenceScore;
    const [updated] = await db.update(userScores).set(updates).where(eq(userScores.userId, userId)).returning();
    return updated;
  }
  async getLeaderboardByScore(type: 'impact'|'reputation'|'influence') {
    const col = type === 'impact' ? userScores.impactScore : type === 'reputation' ? userScores.reputationScore : userScores.influenceScore;
    return await db.select().from(userScores).orderBy(desc(col)).limit(10);
  }

  // =====================
  // MISSIONS
  // =====================
  async getMissions(status?: string) {
    if (status) {
      return await db.select().from(missions).where(eq(missions.status, status)).orderBy(desc(missions.startDate));
    }
    return await db.select().from(missions).orderBy(desc(missions.startDate));
  }
  async getMission(id: number) {
    const [mission] = await db.select().from(missions).where(eq(missions.id, id));
    return mission;
  }
  async createMission(createdBy: string, mission: any) {
    const [created] = await db.insert(missions).values({ ...mission, createdBy }).returning();
    return created;
  }
  async joinMission(missionId: number, userId: string) {
    const existing = await db.select().from(missionParticipants)
      .where(and(eq(missionParticipants.missionId, missionId), eq(missionParticipants.userId, userId)));
    if (existing.length > 0) return existing[0];
    const [created] = await db.insert(missionParticipants).values({ missionId, userId }).returning();
    return created;
  }
  async getMissionParticipants(missionId: number) {
    return await db.select().from(missionParticipants).where(eq(missionParticipants.missionId, missionId));
  }
  async getUserMissions(userId: string) {
    const participations = await db.select().from(missionParticipants).where(eq(missionParticipants.userId, userId));
    const result = [];
    for (const p of participations) {
      const mission = await this.getMission(p.missionId);
      if (mission) result.push({ mission, participant: p });
    }
    return result;
  }
  async submitMissionProof(missionId: number, userId: string, proof: string) {
    const [updated] = await db.update(missionParticipants)
      .set({ proofSubmission: proof, status: 'completed', contributionScore: 100 })
      .where(and(eq(missionParticipants.missionId, missionId), eq(missionParticipants.userId, userId)))
      .returning();
    return updated;
  }

  // =====================
  // SKILLS
  // =====================
  async getSkills() {
    return await db.select().from(skills).orderBy(skills.levelRequired);
  }
  async getUserSkills(userId: string) {
    const us = await db.select().from(userSkills).where(eq(userSkills.userId, userId));
    const result: (UserSkill & { skill: Skill })[] = [];
    for (const s of us) {
      const [skill] = await db.select().from(skills).where(eq(skills.id, s.skillId));
      if (skill) result.push({ ...s, skill });
    }
    return result;
  }
  async unlockSkill(userId: string, skillId: number) {
    const existing = await db.select().from(userSkills).where(and(eq(userSkills.userId, userId), eq(userSkills.skillId, skillId)));
    if (existing.length > 0) return existing[0];
    const [created] = await db.insert(userSkills).values({ userId, skillId }).returning();
    return created;
  }

  // =====================
  // CHALLENGES
  // =====================
  async getWeeklyChallenges() {
    return await db.select().from(weeklyChallenges).orderBy(desc(weeklyChallenges.startDate));
  }
  async getChallengeSubmissions(challengeId: number) {
    return await db.select().from(challengeSubmissions)
      .where(eq(challengeSubmissions.challengeId, challengeId))
      .orderBy(desc(challengeSubmissions.votes));
  }
  async submitChallenge(userId: string, challengeId: number, content: string) {
    const [created] = await db.insert(challengeSubmissions).values({ userId, challengeId, content }).returning();
    return created;
  }
  async voteChallengeSubmission(submissionId: number) {
    const [sub] = await db.select().from(challengeSubmissions).where(eq(challengeSubmissions.id, submissionId));
    if (!sub) throw new Error("Submission not found");
    const [updated] = await db.update(challengeSubmissions).set({ votes: sub.votes + 1 }).where(eq(challengeSubmissions.id, submissionId)).returning();
    return updated;
  }

  // =====================
  // STREAKS
  // =====================
  async getUserStreak(userId: string) {
    const [streak] = await db.select().from(userStreaks).where(eq(userStreaks.userId, userId));
    return streak;
  }
  async updateStreak(userId: string) {
    const existing = await this.getUserStreak(userId);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (!existing) {
      const [created] = await db.insert(userStreaks).values({ userId, currentStreak: 1, longestStreak: 1, lastActiveDate: new Date() }).returning();
      return created;
    }
    const lastActive = new Date(existing.lastActiveDate!);
    lastActive.setHours(0, 0, 0, 0);
    const diffDays = Math.floor((today.getTime() - lastActive.getTime()) / (1000 * 60 * 60 * 24));
    let newStreak = existing.currentStreak;
    if (diffDays === 1) {
      newStreak = existing.currentStreak + 1;
    } else if (diffDays > 1) {
      newStreak = 1;
    }
    const newLongest = Math.max(newStreak, existing.longestStreak);
    const [updated] = await db.update(userStreaks)
      .set({ currentStreak: newStreak, longestStreak: newLongest, lastActiveDate: new Date() })
      .where(eq(userStreaks.userId, userId)).returning();
    return updated;
  }

  // =====================
  // MATCHMAKING
  // =====================
  async getMatchmaking(userId: string) {
    const profile = await this.getUserProfile(userId);
    const allProfiles = await db.select().from(userProfiles)
      .where(sql`${userProfiles.userId} != ${userId}`)
      .limit(5);
    const activeMissions = await this.getMissions('active');
    return {
      teammates: allProfiles,
      missions: activeMissions.slice(0, 3),
    };
  }
}

export const storage = new DatabaseStorage();
