import { z } from 'zod';
import { paginationSchema } from './common.validator.js';

export const updateUserSchema = z.object({
  email: z.string().email().max(255).optional(),
  role: z
    .enum([
      'student',
      'freelancer',
      'client',
      'founder',
      'ambassador',
      'moderator',
      'admin',
      'super_admin',
    ])
    .optional(),
  status: z.enum(['active', 'inactive', 'suspended', 'banned', 'pending']).optional(),
});

export const listUsersSchema = paginationSchema.extend({
  role: z
    .enum([
      'student',
      'freelancer',
      'client',
      'founder',
      'ambassador',
      'moderator',
      'admin',
      'super_admin',
    ])
    .optional(),
  status: z.enum(['active', 'inactive', 'suspended', 'banned', 'pending']).optional(),
  search: z.string().max(100).optional(),
});

export type UpdateUserInput = z.infer<typeof updateUserSchema>;
export type ListUsersInput = z.infer<typeof listUsersSchema>;
