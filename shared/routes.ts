import { z } from 'zod';
import { insertProfileSchema, insertWeightLogSchema, profiles, mealPlans, workoutPlans, weightLogs } from './schema';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
};

export const api = {
  profile: {
    get: {
      method: 'GET' as const,
      path: '/api/profile',
      responses: {
        200: z.custom<typeof profiles.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    update: {
      method: 'POST' as const, // Upsert
      path: '/api/profile',
      input: insertProfileSchema.omit({ userId: true }),
      responses: {
        200: z.custom<typeof profiles.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
  },
  mealPlans: {
    getLatest: {
      method: 'GET' as const,
      path: '/api/meal-plans/latest',
      responses: {
        200: z.custom<typeof mealPlans.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    generate: {
      method: 'POST' as const,
      path: '/api/meal-plans/generate',
      input: z.object({}), // No input needed, uses profile
      responses: {
        201: z.custom<typeof mealPlans.$inferSelect>(),
        400: errorSchemas.validation,
        404: errorSchemas.notFound, // Profile not found
      },
    },
  },
  workoutPlans: {
    getLatest: {
      method: 'GET' as const,
      path: '/api/workout-plans/latest',
      responses: {
        200: z.custom<typeof workoutPlans.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    generate: {
      method: 'POST' as const,
      path: '/api/workout-plans/generate',
      input: z.object({}), // No input needed, uses profile
      responses: {
        201: z.custom<typeof workoutPlans.$inferSelect>(),
        400: errorSchemas.validation,
        404: errorSchemas.notFound, // Profile not found
      },
    },
  },
  weightLogs: {
    list: {
      method: 'GET' as const,
      path: '/api/weight-logs',
      responses: {
        200: z.array(z.custom<typeof weightLogs.$inferSelect>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/weight-logs',
      input: insertWeightLogSchema.omit({ userId: true }),
      responses: {
        201: z.custom<typeof weightLogs.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
  },
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
