import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertHabitSchema, insertCompletionSchema } from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Get all habits with stats
  app.get("/api/habits", async (_req, res) => {
    try {
      const habits = await storage.getHabitsWithStats();
      res.json(habits);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch habits" });
    }
  });

  // Create a new habit
  app.post("/api/habits", async (req, res) => {
    try {
      const parsed = insertHabitSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ message: "Invalid habit data" });
      }

      const habit = await storage.createHabit(parsed.data);
      res.status(201).json(habit);
    } catch (error) {
      res.status(500).json({ message: "Failed to create habit" });
    }
  });

  // Delete a habit
  app.delete("/api/habits/:id", async (req, res) => {
    try {
      await storage.deleteHabit(req.params.id);
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Failed to delete habit" });
    }
  });

  // Mark habit as complete for a date
  app.post("/api/habits/:habitId/completions", async (req, res) => {
    try {
      const { habitId } = req.params;
      const parsed = insertCompletionSchema.safeParse({
        ...req.body,
        habitId,
      });

      if (!parsed.success) {
        return res.status(400).json({ message: "Invalid completion data" });
      }

      // Check if already completed
      const existing = await storage.getCompletion(habitId, parsed.data.date);
      if (existing) {
        return res.status(400).json({ message: "Already completed for this date" });
      }

      const completion = await storage.createCompletion(parsed.data);
      res.status(201).json(completion);
    } catch (error) {
      res.status(500).json({ message: "Failed to create completion" });
    }
  });

  // Unmark habit completion
  app.delete("/api/habits/:habitId/completions/:date", async (req, res) => {
    try {
      const { habitId, date } = req.params;
      await storage.deleteCompletion(habitId, date);
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Failed to delete completion" });
    }
  });

  // Get all completions (for heatmap)
  app.get("/api/completions", async (_req, res) => {
    try {
      const completions = await storage.getCompletions();
      res.json(completions);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch completions" });
    }
  });

  // Get progress stats
  app.get("/api/stats", async (_req, res) => {
    try {
      const stats = await storage.getProgressStats();
      res.json(stats);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch stats" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
