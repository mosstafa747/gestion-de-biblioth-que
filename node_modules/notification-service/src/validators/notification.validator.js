import { z } from 'zod';

export const createNotificationSchema = z.object({
  userId: z.string().min(1, 'User ID is required'),
  type: z.enum(['borrow_created', 'book_returned', 'due_soon', 'overdue'], {
    required_error: 'Notification type is required'
  }),
  title: z.string().min(1, 'Title is required'),
  message: z.string().min(1, 'Message is required'),
  channel: z.enum(['email', 'in-app']).optional().default('in-app'),
  metadata: z.record(z.any()).optional()
});
