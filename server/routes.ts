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

  app.get(api.profile.get.path, isAuthenticated, async (req: any, res) => {
    const profile = await storage.getUserProfile(req.user.claims.sub);
    res.json(profile || { userId: req.user.claims.sub, role: 'Public', points: 0, badges: [] });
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

  app.get(api.gamification.getLeaderboard.path, async (req, res) => {
    const leaderboard = await storage.getLeaderboard();
    res.json(leaderboard);
  });

  seedDatabase().catch(console.error);

  return httpServer;
}

export async function seedDatabase() {
  const projects = await storage.getProjects();
  if (projects.length === 0) {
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
}
