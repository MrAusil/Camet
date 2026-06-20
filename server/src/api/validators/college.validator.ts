import { z } from 'zod';
import { paginationSchema } from './common.validator.js';

export const createCollegeSchema = z.object({
  name: z.string().min(2).max(200).trim(),
  slug: z
    .string()
    .min(2)
    .max(200)
    .regex(/^[a-z0-9-]+$/, 'Slug must contain only lowercase letters, numbers, and hyphens'),
  domain: z
    .string()
    .min(3)
    .max(200)
    .regex(/^[a-z0-9.-]+\.[a-z]{2,}$/, 'Invalid domain format'),
  logo: z.string().url().max(500).optional(),
  location: z.string().max(200).trim().optional(),
  status: z.enum(['active', 'inactive', 'pending']).default('pending'),
});

export const updateCollegeSchema = createCollegeSchema.partial();

export const listCollegesSchema = paginationSchema.extend({
  status: z.enum(['active', 'inactive', 'pending']).optional(),
  search: z.string().max(100).optional(),
});

export type CreateCollegeInput = z.infer<typeof createCollegeSchema>;
export type UpdateCollegeInput = z.infer<typeof updateCollegeSchema>;
export type ListCollegesInput = z.infer<typeof listCollegesSchema>;
