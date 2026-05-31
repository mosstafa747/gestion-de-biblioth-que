import { z } from 'zod';

export const createBorrowSchema = z.object({
  bookId: z.string().min(1, 'Book ID is required'),
  userId: z.string().optional(),
  dueDate: z.string().optional() // Fallback to 14 days default if not supplied
});

export const updateStatusSchema = z.object({
  status: z.enum(['pending', 'borrowed', 'returned', 'overdue', 'cancelled'], {
    required_error: 'Status is required'
  })
});
