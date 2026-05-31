import { z } from 'zod';

export const createBookSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  author: z.string().min(1, 'Author is required'),
  ISBN: z.string().min(3, 'ISBN must be at least 3 characters'),
  category: z.string().min(1, 'Category is required'),
  description: z.string().optional(),
  quantity: z.number().int().min(0, 'Quantity cannot be negative'),
  availableCopies: z.number().int().min(0, 'Available copies cannot be negative').optional(),
  publishedYear: z.number().int().min(1000).max(new Date().getFullYear() + 1).optional(),
  language: z.string().optional(),
  coverImageUrl: z.string().optional()
});

export const updateBookSchema = z.object({
  title: z.string().min(1).optional(),
  author: z.string().min(1).optional(),
  ISBN: z.string().min(3).optional(),
  category: z.string().min(1).optional(),
  description: z.string().optional(),
  quantity: z.number().int().min(0).optional(),
  availableCopies: z.number().int().min(0).optional(),
  publishedYear: z.number().int().min(1000).max(new Date().getFullYear() + 1).optional(),
  language: z.string().optional(),
  coverImageUrl: z.string().optional()
});

export const updateStockSchema = z.object({
  action: z.enum(['increment', 'decrement'], {
    required_error: 'Action must be either increment or decrement'
  }),
  count: z.number().int().positive('Count must be greater than 0').optional()
});
