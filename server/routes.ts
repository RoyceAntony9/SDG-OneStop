import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { setupAuth, registerAuthRoutes, isAuthenticated } from "./replit_integrations/auth";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  await setupAuth(app);
  registerAuthRoutes(app);

  // ========================
  // PROJECTS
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

  app.post(api.projects.create.path, isAuthenticated, async (req: any, res) => {
    try {
      const input = api.projects.create.input.parse(req.body);
      const userId = req.user.claims.sub;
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

  app.post(api.projects.upvote.path, isAuthenticated, async (req, res) => {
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
  app.get(api.profile.get.path, isAuthenticated, async (req: any, res) => {
    const profile = await storage.getUserProfile(req.user.claims.sub);
    res.json(profile || { userId: req.user.claims.sub, role: 'public', points: 0, badges: [] });
  });

  app.post(api.profile.update.path, isAuthenticated, async (req: any, res) => {
    try {
      const input = api.profile.update.input.parse(req.body);
      const profile = await storage.upsertUserProfile({ ...input, userId: req.user.claims.sub });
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
  app.get(api.collaborations.list.path, isAuthenticated, async (req: any, res) => {
    const collabs = await storage.getCollaborationsForUser(req.user.claims.sub);
    res.json(collabs);
  });

  app.post(api.collaborations.create.path, isAuthenticated, async (req: any, res) => {
    try {
      const input = api.collaborations.create.input.parse(req.body);
      const collab = await storage.createCollaboration(req.user.claims.sub, input);
      res.status(201).json(collab);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      res.status(500).json({ message: "Internal error" });
    }
  });

  app.patch(api.collaborations.update.path, isAuthenticated, async (req: any, res) => {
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
  app.get('/api/identity', isAuthenticated, async (req: any, res) => {
    const identity = await storage.getUserIdentity(req.user.claims.sub);
    res.json(identity || null);
  });

  app.post('/api/identity', isAuthenticated, async (req: any, res) => {
    try {
      const { primaryIdentity } = z.object({ primaryIdentity: z.string().min(1) }).parse(req.body);
      const identity = await storage.upsertUserIdentity(req.user.claims.sub, primaryIdentity);
      res.json(identity);
    } catch (err) {
      if (err instanceof z.ZodError) return res.status(400).json({ message: err.errors[0].message });
      res.status(500).json({ message: "Internal error" });
    }
  });

  app.get('/api/scores', isAuthenticated, async (req: any, res) => {
    const scores = await storage.getUserScores(req.user.claims.sub);
    res.json(scores || { userId: req.user.claims.sub, impactScore: 0, reputationScore: 0, influenceScore: 0 });
  });

  // ========================
  // STREAKS
  // ========================
  app.get('/api/streak', isAuthenticated, async (req: any, res) => {
    const streak = await storage.getUserStreak(req.user.claims.sub);
    res.json(streak || { userId: req.user.claims.sub, currentStreak: 0, longestStreak: 0 });
  });

  app.post('/api/streak/ping', isAuthenticated, async (req: any, res) => {
    const streak = await storage.updateStreak(req.user.claims.sub);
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

  app.post('/api/missions', isAuthenticated, async (req: any, res) => {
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
      const mission = await storage.createMission(req.user.claims.sub, input);
      res.status(201).json(mission);
    } catch (err) {
      if (err instanceof z.ZodError) return res.status(400).json({ message: err.errors[0].message });
      res.status(500).json({ message: "Internal error" });
    }
  });

  app.post('/api/missions/join', isAuthenticated, async (req: any, res) => {
    try {
      const { missionId } = z.object({ missionId: z.number().int() }).parse(req.body);
      const participant = await storage.joinMission(missionId, req.user.claims.sub);
      await storage.upsertUserScores(req.user.claims.sub, { impactScore: 20 });
      await storage.addXpToUser(req.user.claims.sub, 20);
      res.json(participant);
    } catch (err) {
      if (err instanceof z.ZodError) return res.status(400).json({ message: err.errors[0].message });
      res.status(500).json({ message: "Internal error" });
    }
  });

  app.post('/api/missions/proof', isAuthenticated, async (req: any, res) => {
    try {
      const { missionId, proof } = z.object({ missionId: z.number().int(), proof: z.string().min(1) }).parse(req.body);
      const participant = await storage.submitMissionProof(missionId, req.user.claims.sub, proof);
      await storage.upsertUserScores(req.user.claims.sub, { impactScore: 100 });
      await storage.addXpToUser(req.user.claims.sub, 100);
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

  app.get('/api/user/missions', isAuthenticated, async (req: any, res) => {
    const missions = await storage.getUserMissions(req.user.claims.sub);
    res.json(missions);
  });

  // ========================
  // SKILLS
  // ========================
  app.get('/api/skills', async (req, res) => {
    const skillList = await storage.getSkills();
    res.json(skillList);
  });

  app.get('/api/user/skills', isAuthenticated, async (req: any, res) => {
    const userSkillList = await storage.getUserSkills(req.user.claims.sub);
    res.json(userSkillList);
  });

  app.post('/api/skills/unlock', isAuthenticated, async (req: any, res) => {
    try {
      const { skillId } = z.object({ skillId: z.number().int() }).parse(req.body);
      const skill = await storage.unlockSkill(req.user.claims.sub, skillId);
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
    const submissions = await storage.getChallengeSubmissions(Number(req.params.id));
    res.json(submissions);
  });

  app.post('/api/challenges/submit', isAuthenticated, async (req: any, res) => {
    try {
      const { challengeId, content } = z.object({ challengeId: z.number().int(), content: z.string().min(5) }).parse(req.body);
      const submission = await storage.submitChallenge(req.user.claims.sub, challengeId, content);
      await storage.upsertUserScores(req.user.claims.sub, { reputationScore: 30 });
      await storage.addXpToUser(req.user.claims.sub, 30);
      res.json(submission);
    } catch (err) {
      if (err instanceof z.ZodError) return res.status(400).json({ message: err.errors[0].message });
      res.status(500).json({ message: "Internal error" });
    }
  });

  app.post('/api/challenges/vote', isAuthenticated, async (req: any, res) => {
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
  // XP (for games & direct award)
  // ========================
  app.post('/api/xp/add', isAuthenticated, async (req: any, res) => {
    try {
      const { amount } = z.object({ amount: z.number().int().min(1).max(500) }).parse(req.body);
      const identity = await storage.addXpToUser(req.user.claims.sub, amount);
      res.json(identity);
    } catch (err) {
      if (err instanceof z.ZodError) return res.status(400).json({ message: err.errors[0].message });
      res.status(500).json({ message: "Internal error" });
    }
  });

  // ========================
  // MATCHMAKING
  // ========================
  app.get('/api/matchmaking/:userId', isAuthenticated, async (req: any, res) => {
    const matches = await storage.getMatchmaking(req.params.userId);
    res.json(matches);
  });

  await seedDatabase();

  return httpServer;
}

export async function seedDatabase() {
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
