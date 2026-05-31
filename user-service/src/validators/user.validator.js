import { z } from 'zod';

export const createUserSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters').optional(),
  passwordHash: z.string().optional(),
  role: z.enum(['admin', 'librarian', 'member']).optional(),
  phone: z.string().optional(),
  address: z.string().optional(),
}).refine(data => data.password || data.passwordHash, {
  message: "Either password or passwordHash must be provided",
  path: ["password"]
});

export const updateUserSchema = z.object({
  name: z.string().min(2).optional(),
  email: z.string().email().optional(),
  phone: z.string().optional(),
  address: z.string().optional(),
  isActive: z.boolean().optional(),
});

export const updateRoleSchema = z.object({
  role: z.enum(['admin', 'librarian', 'member'], {
    required_error: 'Role is required'
  })
});
