import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { db } from "./db";
import { api } from "@shared/routes";
import { z } from "zod";
import { authenticateToken, type AuthRequest } from "./middleware/auth";
import { uploadImage } from "./middleware/upload";
import cookieParser from "cookie-parser";
import { SDG_LIST, SEED_PROJECTS } from "@shared/sdgData";
import { sdgProjects, submissions, certificates, users } from "@shared/schema";
import { eq, desc, and } from "drizzle-orm";
import crypto from "crypto";
import { generateCertificate } from "./services/certificateService";

// Import new route modules
import authRoutes from "./routes/authRoutes";
import activityRoutes from "./routes/activityRoutes";
import submissionRoutes from "./routes/submissionRoutes";
import certificateRoutes from "./routes/certificateRoutes";
import feedRoutes from "./routes/feedRoutes";
import adminRoutes from "./routes/adminRoutes";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  // Mount new modular routes
  app.use("/api/auth", authRoutes);
  app.use("/api/activities", activityRoutes);
  app.use("/api/submissions", submissionRoutes);
  app.use("/api/certificates", certificateRoutes);
  app.use("/api/feed", feedRoutes);
  app.use("/api/admin", adminRoutes);

  // ========================
  // SDG ENDPOINTS (Simplified Pipeline)
  // ========================

  // GET /api/sdgs — returns all 17 SDGs
  app.get("/api/sdgs", (_req, res) => {
    res.json(SDG_LIST);
  });

  // GET /api/sdgs/:id — returns single SDG
  app.get("/api/sdgs/:id", (req, res) => {
    const id = Number(req.params.id);
    const sdg = SDG_LIST.find(s => s.id === id);
    if (!sdg) return res.status(404).json({ message: "SDG not found" });
    res.json(sdg);
  });

  // GET /api/sdgs/:id/projects — returns projects for an SDG
  app.get("/api/sdgs/:id/projects", async (req, res) => {
    const sdgId = Number(req.params.id);
    const projects = await db.select().from(sdgProjects).where(eq(sdgProjects.sdgId, sdgId));
    res.json(projects);
  });

  // GET /api/sdg-projects — returns all SDG projects
  app.get("/api/sdg-projects", async (_req, res) => {
    const projects = await db.select().from(sdgProjects).orderBy(sdgProjects.sdgId);
    res.json(projects);
  });

  // GET /api/sdg-projects/:id — returns single project
  app.get("/api/sdg-projects/:id", async (req, res) => {
    const [project] = await db.select().from(sdgProjects).where(eq(sdgProjects.id, Number(req.params.id)));
    if (!project) return res.status(404).json({ message: "Project not found" });
    res.json(project);
  });

  // POST /api/sdg-projects/:id/participate — upload proof image
  app.post("/api/sdg-projects/:id/participate", authenticateToken, uploadImage.single("image"), async (req: any, res) => {
    try {
      const projectId = Number(req.params.id);
      const userId = req.user.id;

      // Verify project exists
      const [project] = await db.select().from(sdgProjects).where(eq(sdgProjects.id, projectId));
      if (!project) {
        return res.status(404).json({ message: "Project not found" });
      }

      if (!req.file) {
        return res.status(400).json({ message: "Proof image is required" });
      }

      const imageUrl = `/uploads/images/${req.file.filename}`;

      const [submission] = await db.insert(submissions).values({
        userId,
        activityId: 0, // not used in simplified flow
        sdgProjectId: projectId,
        imageUrl,
        status: "pending",
      }).returning();

      res.status(201).json(submission);
    } catch (err) {
      console.error("Participate error:", err);
      res.status(500).json({ message: "Internal error" });
    }
  });

  // GET /api/my-submissions — get current user's project submissions
  app.get("/api/my-submissions", authenticateToken, async (req: any, res) => {
    const userId = req.user.id;
    const subs = await db.select().from(submissions)
      .where(eq(submissions.userId, userId))
      .orderBy(desc(submissions.timestamp));

    // Enrich with project info
    const enriched = [];
    for (const sub of subs) {
      let project = null;
      let sdg = null;
      if (sub.sdgProjectId) {
        const [p] = await db.select().from(sdgProjects).where(eq(sdgProjects.id, sub.sdgProjectId));
        if (p) {
          project = p;
          sdg = SDG_LIST.find(s => s.id === p.sdgId) || null;
        }
      }
      enriched.push({ ...sub, project, sdg });
    }
    res.json(enriched);
  });

  // GET /api/my-certificates — get current user's certificates
  app.get("/api/my-certificates", authenticateToken, async (req: any, res) => {
    const userId = req.user.id;
    const certs = await db.select().from(certificates)
      .where(eq(certificates.userId, userId))
      .orderBy(desc(certificates.issuedAt));

    const enriched = [];
    for (const cert of certs) {
      let project = null;
      let sdg = null;
      if (cert.sdgProjectId) {
        const [p] = await db.select().from(sdgProjects).where(eq(sdgProjects.id, cert.sdgProjectId));
        if (p) {
          project = p;
          sdg = SDG_LIST.find(s => s.id === p.sdgId) || null;
        }
      }
      enriched.push({ ...cert, project, sdg });
    }
    res.json(enriched);
  });

  // PATCH /api/sdg-submissions/:id/review — admin approve/reject (simplified)
  app.patch("/api/sdg-submissions/:id/review", authenticateToken, async (req: any, res) => {
    try {
      if (req.user.role !== "admin") {
        return res.status(403).json({ message: "Admin access required" });
      }

      const { status } = req.body;
      if (!["approved", "rejected"].includes(status)) {
        return res.status(400).json({ message: "Status must be approved or rejected" });
      }

      const [submission] = await db.select().from(submissions).where(eq(submissions.id, Number(req.params.id)));
      if (!submission) return res.status(404).json({ message: "Submission not found" });

      const [updated] = await db.update(submissions)
        .set({ status })
        .where(eq(submissions.id, Number(req.params.id)))
        .returning();

      // If approved, generate certificate
      if (status === "approved" && submission.sdgProjectId) {
        const [project] = await db.select().from(sdgProjects).where(eq(sdgProjects.id, submission.sdgProjectId));
        const [user] = await db.select().from(users).where(eq(users.id, submission.userId));

        if (project && user) {
          const sdg = SDG_LIST.find(s => s.id === project.sdgId);
          const certId = crypto.randomUUID();
          const certData = await generateCertificate({
            userName: `${user.firstName || ""} ${user.lastName || ""}`.trim() || user.email,
            activityTitle: project.title,
            sdgTitle: sdg?.title || `SDG ${project.sdgId}`,
            sdgId: project.sdgId,
            date: new Date(),
            certificateId: certId,
            activityId: 0,
          });

          await db.insert(certificates).values({
            userId: submission.userId,
            activityId: 0,
            sdgProjectId: submission.sdgProjectId,
            submissionId: submission.id,
            certificateUrl: certData.url,
            certificateHash: certData.hash,
          });
        }
      }

      res.json(updated);
    } catch (err) {
      console.error("Review submission error:", err);
      res.status(500).json({ message: "Internal error" });
    }
  });

  // GET /api/sdg-submissions/pending — admin get pending SDG submissions
  app.get("/api/sdg-submissions/pending", authenticateToken, async (req: any, res) => {
    if (req.user.role !== "admin") {
      return res.status(403).json({ message: "Admin access required" });
    }

    const subs = await db.select().from(submissions)
      .where(eq(submissions.status, "pending"))
      .orderBy(desc(submissions.timestamp));

    const enriched = [];
    for (const sub of subs) {
      let project = null;
      let sdg = null;
      let userName = "Unknown";
      if (sub.sdgProjectId) {
        const [p] = await db.select().from(sdgProjects).where(eq(sdgProjects.id, sub.sdgProjectId));
        if (p) {
          project = p;
          sdg = SDG_LIST.find(s => s.id === p.sdgId) || null;
        }
      }
      const [user] = await db.select().from(users).where(eq(users.id, sub.userId));
      if (user) userName = `${user.firstName || ""} ${user.lastName || ""}`.trim() || user.email;
      enriched.push({ ...sub, project, sdg, userName });
    }
    res.json(enriched);
  });

  // GET /api/sdg-submissions/all — admin get all SDG submissions
  app.get("/api/sdg-submissions/all", authenticateToken, async (req: any, res) => {
    if (req.user.role !== "admin") {
      return res.status(403).json({ message: "Admin access required" });
    }

    const subs = await db.select().from(submissions)
      .orderBy(desc(submissions.timestamp));

    const enriched = [];
    for (const sub of subs) {
      let project = null;
      let sdg = null;
      let userName = "Unknown";
      if (sub.sdgProjectId) {
        const [p] = await db.select().from(sdgProjects).where(eq(sdgProjects.id, sub.sdgProjectId));
        if (p) {
          project = p;
          sdg = SDG_LIST.find(s => s.id === p.sdgId) || null;
        }
      }
      const [user] = await db.select().from(users).where(eq(users.id, sub.userId));
      if (user) userName = `${user.firstName || ""} ${user.lastName || ""}`.trim() || user.email;
      enriched.push({ ...sub, project, sdg, userName });
    }
    res.json(enriched);
  });

  // ========================
  // PROJECTS (legacy routes preserved)
  // ========================
  app.get(api.projects.list.path, async (req, res) => {
    const sdg = req.query.sdg ? Number(req.query.sdg) : undefined;
    const projects = await storage.getProjects(sdg);
    res.json(projects);
  });

  app.get(api.projects.get.path, async (req, res) => {
    const project = await storage.getProject(Number(req.params.id));
    if (!project) return res.status(404).json({ message: "Not found" });
    res.json(project);
  });

  app.post(api.projects.create.path, authenticateToken, async (req: any, res) => {
    try {
      const input = api.projects.create.input.parse(req.body);
      const userId = req.user.id;
      const project = await storage.createProject(userId, input);
      await storage.upsertUserScores(userId, { impactScore: 50 });
      await storage.addXpToUser(userId, 50);
      await storage.updateStreak(userId);
      res.status(201).json(project);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      res.status(500).json({ message: "Internal error" });
    }
  });

  app.post(api.projects.upvote.path, authenticateToken, async (req, res) => {
    try {
      const project = await storage.upvoteProject(Number(req.params.id));
      res.json(project);
    } catch (err) {
      res.status(404).json({ message: "Not found" });
    }
  });

  // ========================
  // PROFILE
  // ========================
  app.get(api.profile.get.path, authenticateToken, async (req: any, res) => {
    const profile = await storage.getUserProfile(req.user.id);
    res.json(profile || { userId: req.user.id, role: 'public', points: 0, badges: [] });
  });

  app.post(api.profile.update.path, authenticateToken, async (req: any, res) => {
    try {
      const input = api.profile.update.input.parse(req.body);
      const profile = await storage.upsertUserProfile({ ...input, userId: req.user.id });
      res.json(profile);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      res.status(500).json({ message: "Internal error" });
    }
  });

  // ========================
  // COLLABORATIONS
  // ========================
  app.get(api.collaborations.list.path, authenticateToken, async (req: any, res) => {
    const collabs = await storage.getCollaborationsForUser(req.user.id);
    res.json(collabs);
  });

  app.post(api.collaborations.create.path, authenticateToken, async (req: any, res) => {
    try {
      const input = api.collaborations.create.input.parse(req.body);
      const collab = await storage.createCollaboration(req.user.id, input);
      res.status(201).json(collab);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      res.status(500).json({ message: "Internal error" });
    }
  });

  app.patch(api.collaborations.update.path, authenticateToken, async (req: any, res) => {
    try {
      const input = api.collaborations.update.input.parse(req.body);
      const collab = await storage.updateCollaboration(Number(req.params.id), input.status);
      res.json(collab);
    } catch (err) {
      res.status(500).json({ message: "Internal error" });
    }
  });

  // ========================
  // GAMIFICATION - LEADERBOARD
  // ========================
  app.get(api.gamification.getLeaderboard.path, async (req, res) => {
    const leaderboard = await storage.getLeaderboard();
    res.json(leaderboard);
  });

  app.get('/api/leaderboard/scores', async (req, res) => {
    const type = (req.query.type as string) || 'impact';
    if (!['impact', 'reputation', 'influence'].includes(type)) {
      return res.status(400).json({ message: 'Invalid type' });
    }
    const leaderboard = await storage.getLeaderboardByScore(type as 'impact'|'reputation'|'influence');
    res.json(leaderboard);
  });

  // ========================
  // IDENTITIES
  // ========================
  app.get('/api/identity', authenticateToken, async (req: any, res) => {
    const identity = await storage.getUserIdentity(req.user.id);
    res.json(identity || null);
  });

  app.post('/api/identity', authenticateToken, async (req: any, res) => {
    try {
      const { primaryIdentity } = z.object({ primaryIdentity: z.string().min(1) }).parse(req.body);
      const identity = await storage.upsertUserIdentity(req.user.id, primaryIdentity);
      res.json(identity);
    } catch (err) {
      if (err instanceof z.ZodError) return res.status(400).json({ message: err.errors[0].message });
      res.status(500).json({ message: "Internal error" });
    }
  });

  app.get('/api/scores', authenticateToken, async (req: any, res) => {
    const scores = await storage.getUserScores(req.user.id);
    res.json(scores || { userId: req.user.id, impactScore: 0, reputationScore: 0, influenceScore: 0 });
  });

  // ========================
  // STREAKS
  // ========================
  app.get('/api/streak', authenticateToken, async (req: any, res) => {
    const streak = await storage.getUserStreak(req.user.id);
    res.json(streak || { userId: req.user.id, currentStreak: 0, longestStreak: 0 });
  });

  app.post('/api/streak/ping', authenticateToken, async (req: any, res) => {
    const streak = await storage.updateStreak(req.user.id);
    res.json(streak);
  });

  // ========================
  // MISSIONS
  // ========================
  app.get('/api/missions', async (req, res) => {
    const status = req.query.status as string | undefined;
    const missionList = await storage.getMissions(status);
    res.json(missionList);
  });

  app.get('/api/missions/:id', async (req, res) => {
    const mission = await storage.getMission(Number(req.params.id));
    if (!mission) return res.status(404).json({ message: "Not found" });
    res.json(mission);
  });

  app.post('/api/missions', authenticateToken, async (req: any, res) => {
    try {
      const input = z.object({
        title: z.string().min(3),
        description: z.string().min(10),
        sdgGoal: z.number().int().min(1).max(17),
        location: z.string().min(2),
        startDate: z.string().transform(v => new Date(v)),
        endDate: z.string().transform(v => new Date(v)),
        maxParticipants: z.number().int().min(2).max(200).default(20),
        rewardXp: z.number().int().min(10).default(100),
      }).parse(req.body);
      const mission = await storage.createMission(req.user.id, input);
      res.status(201).json(mission);
    } catch (err) {
      if (err instanceof z.ZodError) return res.status(400).json({ message: err.errors[0].message });
      res.status(500).json({ message: "Internal error" });
    }
  });

  app.post('/api/missions/join', authenticateToken, async (req: any, res) => {
    try {
      const { missionId } = z.object({ missionId: z.number().int() }).parse(req.body);
      const participant = await storage.joinMission(missionId, req.user.id);
      await storage.upsertUserScores(req.user.id, { impactScore: 20 });
      await storage.addXpToUser(req.user.id, 20);
      res.json(participant);
    } catch (err) {
      if (err instanceof z.ZodError) return res.status(400).json({ message: err.errors[0].message });
      res.status(500).json({ message: "Internal error" });
    }
  });

  app.post('/api/missions/proof', authenticateToken, async (req: any, res) => {
    try {
      const { missionId, proof } = z.object({ missionId: z.number().int(), proof: z.string().min(1) }).parse(req.body);
      const participant = await storage.submitMissionProof(missionId, req.user.id, proof);
      await storage.upsertUserScores(req.user.id, { impactScore: 100 });
      await storage.addXpToUser(req.user.id, 100);
      res.json(participant);
    } catch (err) {
      if (err instanceof z.ZodError) return res.status(400).json({ message: err.errors[0].message });
      res.status(500).json({ message: "Internal error" });
    }
  });

  app.get('/api/missions/:id/participants', async (req, res) => {
    const participants = await storage.getMissionParticipants(Number(req.params.id));
    res.json(participants);
  });

  app.get('/api/user/missions', authenticateToken, async (req: any, res) => {
    const missions = await storage.getUserMissions(req.user.id);
    res.json(missions);
  });

  // ========================
  // SKILLS
  // ========================
  app.get('/api/skills', async (req, res) => {
    const skillList = await storage.getSkills();
    res.json(skillList);
  });

  app.get('/api/user/skills', authenticateToken, async (req: any, res) => {
    const userSkillList = await storage.getUserSkills(req.user.id);
    res.json(userSkillList);
  });

  app.post('/api/skills/unlock', authenticateToken, async (req: any, res) => {
    try {
      const { skillId } = z.object({ skillId: z.number().int() }).parse(req.body);
      const skill = await storage.unlockSkill(req.user.id, skillId);
      res.json(skill);
    } catch (err) {
      if (err instanceof z.ZodError) return res.status(400).json({ message: err.errors[0].message });
      res.status(500).json({ message: "Internal error" });
    }
  });

  // ========================
  // WEEKLY CHALLENGES
  // ========================
  app.get('/api/challenges', async (req, res) => {
    const challenges = await storage.getWeeklyChallenges();
    res.json(challenges);
  });

  app.get('/api/challenges/:id/submissions', async (req, res) => {
    const subs = await storage.getChallengeSubmissions(Number(req.params.id));
    res.json(subs);
  });

  app.post('/api/challenges/submit', authenticateToken, async (req: any, res) => {
    try {
      const { challengeId, content } = z.object({ challengeId: z.number().int(), content: z.string().min(5) }).parse(req.body);
      const submission = await storage.submitChallenge(req.user.id, challengeId, content);
      await storage.upsertUserScores(req.user.id, { reputationScore: 30 });
      await storage.addXpToUser(req.user.id, 30);
      res.json(submission);
    } catch (err) {
      if (err instanceof z.ZodError) return res.status(400).json({ message: err.errors[0].message });
      res.status(500).json({ message: "Internal error" });
    }
  });

  app.post('/api/challenges/vote', authenticateToken, async (req: any, res) => {
    try {
      const { submissionId } = z.object({ submissionId: z.number().int() }).parse(req.body);
      const submission = await storage.voteChallengeSubmission(submissionId);
      res.json(submission);
    } catch (err) {
      if (err instanceof z.ZodError) return res.status(400).json({ message: err.errors[0].message });
      res.status(500).json({ message: "Internal error" });
    }
  });

  // ========================
  // ACTIVITY DATA (for dashboard charts)
  // ========================
  app.get('/api/activity/weekly', authenticateToken, async (req: any, res) => {
    const userId = req.user.id;
    const { sql } = await import('drizzle-orm');

    // Get user's submissions grouped by day of week for last 7 days
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const result = [];

    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      date.setHours(0, 0, 0, 0);

      const nextDate = new Date(date);
      nextDate.setDate(nextDate.getDate() + 1);

      const count = await db.select({ count: sql<number>`count(*)` })
        .from(submissions)
        .where(sql`${submissions.userId} = ${userId} AND ${submissions.timestamp} >= ${date} AND ${submissions.timestamp} < ${nextDate} AND ${submissions.status} = 'approved'`);

      result.push({
        name: dayNames[date.getDay()],
        contributions: Number(count[0]?.count || 0)
      });
    }

    res.json(result);
  });

  // ========================
  // XP
  // ========================
  app.post('/api/xp/add', authenticateToken, async (req: any, res) => {
    try {
      const { amount } = z.object({ amount: z.number().int().min(1).max(500) }).parse(req.body);
      const identity = await storage.addXpToUser(req.user.id, amount);
      res.json(identity);
    } catch (err) {
      if (err instanceof z.ZodError) return res.status(400).json({ message: err.errors[0].message });
      res.status(500).json({ message: "Internal error" });
    }
  });

  // ========================
  // MATCHMAKING
  // ========================
  app.get('/api/matchmaking/:userId', authenticateToken, async (req: any, res) => {
    const matches = await storage.getMatchmaking(req.params.userId);
    res.json(matches);
  });

  await seedDatabase();

  return httpServer;
}

export async function seedDatabase() {
  // Seed SDG projects
  const existingSdgProjects = await db.select().from(sdgProjects);
  if (existingSdgProjects.length === 0) {
    console.log("[seed] Seeding 17 SDG projects...");
    for (const proj of SEED_PROJECTS) {
      await db.insert(sdgProjects).values({
        title: proj.title,
        description: proj.description,
        location: proj.location,
        sdgId: proj.sdgId,
      });
    }
    console.log("[seed] ✓ 17 SDG projects seeded successfully");
  }

  // Seed legacy projects
  const projectList = await storage.getProjects();
  if (projectList.length === 0) {
    const mockAuthor = "mock-author-id";
    await storage.createProject(mockAuthor, {
      title: "Clean Water Initiative in Rural Areas",
      description: "A project focused on building sustainable water purification systems.",
      sdgs: [6, 3],
      location: "Global South",
      skillsNeeded: ["Engineering", "Project Management"]
    });
    await storage.createProject(mockAuthor, {
      title: "Tech Education for Girls",
      description: "Providing laptops and coding classes to young girls in developing nations.",
      sdgs: [4, 5],
      location: "Sub-Saharan Africa",
      skillsNeeded: ["Teaching", "Web Development"]
    });
    await storage.createProject(mockAuthor, {
      title: "Ocean Cleanup Drones",
      description: "Autonomous drones to collect plastic waste from the ocean surface.",
      sdgs: [14],
      location: "Pacific Ocean",
      skillsNeeded: ["Robotics", "Marine Biology"]
    });
  }

  // Seed skills if empty
  const skillList = await storage.getSkills();
  if (skillList.length === 0) {
    const { db } = await import("./db");
    const { skills } = await import("@shared/schema");
    await db.insert(skills).values([
      { name: "Climate Literacy", category: "Climate Action", levelRequired: 1, description: "Understand climate science and carbon cycles.", icon: "🌍", xpReward: 50 },
      { name: "Data Analysis", category: "Research", levelRequired: 1, description: "Analyze impact data with statistical tools.", icon: "📊", xpReward: 60 },
      { name: "Community Organizing", category: "Social", levelRequired: 1, description: "Mobilize communities for local SDG projects.", icon: "🤝", xpReward: 50 },
      { name: "Policy Writing", category: "Governance", levelRequired: 2, description: "Draft policy proposals for government bodies.", icon: "📜", xpReward: 80 },
      { name: "Renewable Energy", category: "Energy", levelRequired: 2, description: "Design and implement solar/wind energy solutions.", icon: "⚡", xpReward: 100 },
      { name: "Marine Biology", category: "Ocean", levelRequired: 2, description: "Study ocean ecosystems for conservation efforts.", icon: "🌊", xpReward: 90 },
      { name: "Agri-Tech", category: "Food", levelRequired: 3, description: "Apply technology to sustainable agriculture.", icon: "🌾", xpReward: 120 },
      { name: "Health Systems", category: "Health", levelRequired: 3, description: "Design resilient public health infrastructure.", icon: "🏥", xpReward: 130 },
      { name: "Impact Finance", category: "Economic", levelRequired: 4, description: "Structure investments for sustainable returns.", icon: "💰", xpReward: 200 },
      { name: "AI for Good", category: "Technology", levelRequired: 4, description: "Apply machine learning to social challenges.", icon: "🤖", xpReward: 250 },
    ]);
  }

  // Seed weekly challenges if empty
  const challenges = await storage.getWeeklyChallenges();
  if (challenges.length === 0) {
    const { db } = await import("./db");
    const { weeklyChallenges } = await import("@shared/schema");
    const now = new Date();
    const endOfWeek = new Date(now);
    endOfWeek.setDate(endOfWeek.getDate() + 7);
    const nextWeekEnd = new Date(endOfWeek);
    nextWeekEnd.setDate(nextWeekEnd.getDate() + 7);
    await db.insert(weeklyChallenges).values([
      {
        sdgFocus: 13,
        title: "Document a Local Climate Impact",
        description: "Share a photo, video, or written account of observable climate change in your community. What has changed in the last decade?",
        startDate: now,
        endDate: endOfWeek,
        rewardPoints: 200,
        status: 'active',
      },
      {
        sdgFocus: 4,
        title: "Teach Someone a Sustainability Skill",
        description: "Document your experience teaching a friend, family member, or community group about sustainable living practices.",
        startDate: now,
        endDate: endOfWeek,
        rewardPoints: 150,
        status: 'active',
      },
      {
        sdgFocus: 2,
        title: "Zero-Waste Meal Challenge",
        description: "Prepare a complete meal using only local, seasonal, and zero-waste ingredients. Share your recipe and impact.",
        startDate: endOfWeek,
        endDate: nextWeekEnd,
        rewardPoints: 100,
        status: 'upcoming',
      },
    ]);
  }

  // Seed missions if empty
  const missionList = await storage.getMissions();
  if (missionList.length === 0) {
    const now = new Date();
    const endDate1 = new Date(now); endDate1.setDate(endDate1.getDate() + 14);
    const endDate2 = new Date(now); endDate2.setDate(endDate2.getDate() + 21);
    const endDate3 = new Date(now); endDate3.setDate(endDate3.getDate() + 7);
    await storage.createMission("system", {
      title: "Plant 10,000 Trees Initiative",
      description: "Join forces with changemakers worldwide to plant trees in deforested regions. Document your planting efforts and share GPS coordinates.",
      sdgGoal: 15,
      location: "Global",
      startDate: now,
      endDate: endDate1,
      maxParticipants: 500,
      rewardXp: 200,
    });
    await storage.createMission("system", {
      title: "Ocean Plastic Audit",
      description: "Conduct a beach or waterway survey to count and categorize plastic waste. Submit your findings to the global impact database.",
      sdgGoal: 14,
      location: "Coastal Regions",
      startDate: now,
      endDate: endDate2,
      maxParticipants: 200,
      rewardXp: 150,
    });
    await storage.createMission("system", {
      title: "Community Energy Audit",
      description: "Audit energy usage in your school, office, or community center. Produce a report with recommendations for renewable alternatives.",
      sdgGoal: 7,
      location: "Local",
      startDate: now,
      endDate: endDate3,
      maxParticipants: 100,
      rewardXp: 300,
    });
  }
}
