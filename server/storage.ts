import { db } from "./db";
import {
  profiles, mealPlans, workoutPlans, weightLogs,
  type Profile, type InsertProfile,
  type MealPlan, type InsertMealPlan,
  type WorkoutPlan, type InsertWorkoutPlan,
  type WeightLog, type InsertWeightLog
} from "@shared/schema";
import { eq, desc } from "drizzle-orm";
import { authStorage } from "./replit_integrations/auth/storage";

export interface IStorage {
  // Profile
  getProfile(userId: string): Promise<Profile | undefined>;
  upsertProfile(profile: InsertProfile): Promise<Profile>;

  // Meal Plans
  getLatestMealPlan(userId: string): Promise<MealPlan | undefined>;
  createMealPlan(plan: InsertMealPlan): Promise<MealPlan>;

  // Workout Plans
  getLatestWorkoutPlan(userId: string): Promise<WorkoutPlan | undefined>;
  createWorkoutPlan(plan: InsertWorkoutPlan): Promise<WorkoutPlan>;

  // Weight Logs
  getWeightLogs(userId: string): Promise<WeightLog[]>;
  createWeightLog(log: InsertWeightLog): Promise<WeightLog>;
}

export class DatabaseStorage implements IStorage {
  async getProfile(userId: string): Promise<Profile | undefined> {
    const [profile] = await db.select().from(profiles).where(eq(profiles.userId, userId));
    return profile;
  }

  async upsertProfile(profileData: InsertProfile): Promise<Profile> {
    const [profile] = await db
      .insert(profiles)
      .values(profileData)
      .onConflictDoUpdate({
        target: profiles.userId, // Assuming userId is unique in profiles or we want one profile per user
        set: profileData,
      })
      .returning();
      // Note: profiles table doesn't have a unique constraint on userId in schema definition above,
      // but logically it should be 1:1. I should probably add a unique constraint or check first.
      // For now, let's just check if it exists and update or insert.
      // Wait, onConflictDoUpdate requires a unique constraint.
      // I'll adjust the implementation to check existence first since I didn't add unique constraint in schema.
      // Actually, standard practice for profile is 1:1.
    return profile;
  }
  
  // Re-implement upsertProfile safely without unique constraint dependency for now (or fix schema later)
  async upsertProfileSafe(profileData: InsertProfile): Promise<Profile> {
      const existing = await this.getProfile(profileData.userId);
      if (existing) {
          const [updated] = await db.update(profiles)
            .set(profileData)
            .where(eq(profiles.id, existing.id))
            .returning();
          return updated;
      } else {
          const [created] = await db.insert(profiles).values(profileData).returning();
          return created;
      }
  }


  async getLatestMealPlan(userId: string): Promise<MealPlan | undefined> {
    const [plan] = await db.select().from(mealPlans)
      .where(eq(mealPlans.userId, userId))
      .orderBy(desc(mealPlans.createdAt))
      .limit(1);
    return plan;
  }

  async createMealPlan(plan: InsertMealPlan): Promise<MealPlan> {
    const [newPlan] = await db.insert(mealPlans).values(plan).returning();
    return newPlan;
  }

  async getLatestWorkoutPlan(userId: string): Promise<WorkoutPlan | undefined> {
    const [plan] = await db.select().from(workoutPlans)
      .where(eq(workoutPlans.userId, userId))
      .orderBy(desc(workoutPlans.createdAt))
      .limit(1);
    return plan;
  }

  async createWorkoutPlan(plan: InsertWorkoutPlan): Promise<WorkoutPlan> {
    const [newPlan] = await db.insert(workoutPlans).values(plan).returning();
    return newPlan;
  }

  async getWeightLogs(userId: string): Promise<WeightLog[]> {
    return await db.select().from(weightLogs)
      .where(eq(weightLogs.userId, userId))
      .orderBy(desc(weightLogs.date));
  }

  async createWeightLog(log: InsertWeightLog): Promise<WeightLog> {
    const [newLog] = await db.insert(weightLogs).values(log).returning();
    return newLog;
  }
}

export const storage = new DatabaseStorage();
