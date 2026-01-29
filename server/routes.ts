import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { setupAuth, registerAuthRoutes, isAuthenticated } from "./replit_integrations/auth";
import OpenAI from "openai";

// Initialize OpenAI client
const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  // Setup Auth
  await setupAuth(app);
  registerAuthRoutes(app);

  // Profile Routes
  app.get(api.profile.get.path, isAuthenticated, async (req: any, res) => {
    const userId = req.user.claims.sub;
    const profile = await storage.getProfile(userId);
    if (!profile) {
      return res.status(404).json({ message: "Profile not found" });
    }
    res.json(profile);
  });

  app.post(api.profile.update.path, isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const input = api.profile.update.input.parse(req.body);
      // Use the safe upsert method since we didn't enforce unique constraint on DB level yet
      const profile = await storage.upsertProfileSafe({ ...input, userId });
      res.json(profile);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  // Meal Plan Routes
  app.get(api.mealPlans.getLatest.path, isAuthenticated, async (req: any, res) => {
    const userId = req.user.claims.sub;
    const plan = await storage.getLatestMealPlan(userId);
    if (!plan) {
      return res.status(404).json({ message: "No meal plan found" });
    }
    res.json(plan);
  });

  app.post(api.mealPlans.generate.path, isAuthenticated, async (req: any, res) => {
    const userId = req.user.claims.sub;
    const profile = await storage.getProfile(userId);
    if (!profile) {
      return res.status(404).json({ message: "Profile setup required before generating plans" });
    }

    try {
      const prompt = `
        Generate a weekly meal plan for a person with the following profile:
        Age: ${profile.age}
        Height: ${profile.height}cm
        Weight: ${profile.weight}kg
        Gender: ${profile.gender}
        Goal: ${profile.goal}
        Activity Level: ${profile.activityLevel}
        Dietary Preferences: ${profile.dietaryPreferences || "None"}

        Output ONLY JSON in the following format:
        {
          "Monday": { "breakfast": "...", "lunch": "...", "dinner": "...", "snacks": "..." },
          "Tuesday": ...
          ...
          "Sunday": ...
        }
      `;

      const response = await openai.chat.completions.create({
        model: "gpt-5.1",
        messages: [{ role: "user", content: prompt }],
        response_format: { type: "json_object" },
      });

      const planContent = JSON.parse(response.choices[0].message.content || "{}");
      
      const newPlan = await storage.createMealPlan({
        userId,
        weekStartDate: new Date().toISOString().split('T')[0], // Today as start date
        plan: planContent
      });

      res.status(201).json(newPlan);
    } catch (error) {
      console.error("Meal plan generation error:", error);
      res.status(500).json({ message: "Failed to generate meal plan" });
    }
  });

  // Workout Plan Routes
  app.get(api.workoutPlans.getLatest.path, isAuthenticated, async (req: any, res) => {
    const userId = req.user.claims.sub;
    const plan = await storage.getLatestWorkoutPlan(userId);
    if (!plan) {
      return res.status(404).json({ message: "No workout plan found" });
    }
    res.json(plan);
  });

  app.post(api.workoutPlans.generate.path, isAuthenticated, async (req: any, res) => {
    const userId = req.user.claims.sub;
    const profile = await storage.getProfile(userId);
    if (!profile) {
      return res.status(404).json({ message: "Profile setup required before generating plans" });
    }

    try {
        const prompt = `
          Generate a weekly workout plan for a person with the following profile:
          Age: ${profile.age}
          Height: ${profile.height}cm
          Weight: ${profile.weight}kg
          Gender: ${profile.gender}
          Goal: ${profile.goal}
          Activity Level: ${profile.activityLevel}
  
          Output ONLY JSON in the following format:
          {
            "Monday": { "focus": "...", "exercises": ["ex1", "ex2", ...] },
            "Tuesday": ...
            ...
            "Sunday": ...
          }
        `;
  
        const response = await openai.chat.completions.create({
          model: "gpt-5.1",
          messages: [{ role: "user", content: prompt }],
          response_format: { type: "json_object" },
        });
  
        const planContent = JSON.parse(response.choices[0].message.content || "{}");
        
        const newPlan = await storage.createWorkoutPlan({
          userId,
          weekStartDate: new Date().toISOString().split('T')[0], // Today as start date
          plan: planContent
        });
  
        res.status(201).json(newPlan);
      } catch (error) {
        console.error("Workout plan generation error:", error);
        res.status(500).json({ message: "Failed to generate workout plan" });
      }
  });

  // Weight Log Routes
  app.get(api.weightLogs.list.path, isAuthenticated, async (req: any, res) => {
    const userId = req.user.claims.sub;
    const logs = await storage.getWeightLogs(userId);
    res.json(logs);
  });

  app.post(api.weightLogs.create.path, isAuthenticated, async (req: any, res) => {
    const userId = req.user.claims.sub;
    try {
      const input = api.weightLogs.create.input.parse(req.body);
      const log = await storage.createWeightLog({ ...input, userId });
      res.status(201).json(log);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  return httpServer;
}
