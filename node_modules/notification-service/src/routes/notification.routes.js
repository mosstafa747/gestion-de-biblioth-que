import { Router } from 'express';
import { notificationController } from '../controllers/notification.controller.js';
import { authenticateJWT } from '../../../shared/middlewares/auth.js';

const router = Router();

const authenticateInternalOrJWT = (req, res, next) => {
  const internalKey = req.headers['x-internal-key'];
  const expectedKey = process.env.INTERNAL_SERVICE_KEY || 'fallback_internal_key';
  
  if (internalKey && internalKey === expectedKey) {
    return next();
  }
  
  return authenticateJWT(req, res, next);
};

// Create notification (Internal microservice OR Admin/Librarian)
router.post('/', authenticateInternalOrJWT, notificationController.createNotification);

// Client JWT routes
router.get('/', authenticateJWT, notificationController.getUserNotifications);
router.patch('/read-all', authenticateJWT, notificationController.markAllAsRead);
router.get('/:id', authenticateJWT, notificationController.getNotificationById);
router.patch('/:id/read', authenticateJWT, notificationController.markAsRead);
router.delete('/:id', authenticateJWT, notificationController.deleteNotification);

export default router;
