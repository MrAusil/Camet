import { z } from 'zod';

export const createProfileSchema = z.object({
  displayName: z.string().min(2).max(100).trim(),
  username: z
    .string()
    .min(3)
    .max(50)
    .regex(/^[a-zA-Z0-9_]+$/, 'Username can only contain letters, numbers, and underscores'),
  bio: z.string().max(2000).trim().optional(),
  department: z.string().max(100).trim().optional(),
  year: z.number().int().min(1).max(8).optional(),
  collegeId: z.number().int().positive().optional(),
  location: z.string().max(200).trim().optional(),
  socialLinks: z
    .record(z.string().url())
    .optional()
    .default({}),
  skills: z
    .array(z.string().min(1).max(50).trim())
    .max(30, 'Maximum 30 skills allowed')
    .optional()
    .default([]),
  portfolioLinks: z
    .array(
      z.object({
        title: z.string().min(1).max(100),
        url: z.string().url(),
      }),
    )
    .max(10, 'Maximum 10 portfolio links allowed')
    .optional()
    .default([]),
});

export const updateProfileSchema = createProfileSchema.partial();

export type CreateProfileInput = z.infer<typeof createProfileSchema>;
export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
