import mongoose from 'mongoose';
import { notificationService } from '../services/notification.service.js';
import { createNotificationSchema } from '../validators/notification.validator.js';
import { BadRequestError, ForbiddenError } from '../../../shared/errors/AppError.js';
import { asyncHandler } from '../../../shared/utils/asyncHandler.js';

const validateObjectId = (id) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new BadRequestError('Invalid ID format');
  }
};

export const notificationController = {
  createNotification: asyncHandler(async (req, res) => {
    const validatedData = createNotificationSchema.parse(req.body);
    const notification = await notificationService.createNotification(validatedData);
    res.status(201).json({
      success: true,
      message: 'Notification logged successfully',
      data: notification
    });
  }),

  getUserNotifications: asyncHandler(async (req, res) => {
    const { page, limit, isRead } = req.query;
    
    let userId = req.user.userId;
    if (req.query.userId && req.query.userId !== req.user.userId) {
      if (req.user.role !== 'admin' && req.user.role !== 'librarian') {
        throw new ForbiddenError('You can only retrieve your own notifications');
      }
      userId = req.query.userId;
    }
    
    validateObjectId(userId);

    const filters = {};
    if (isRead !== undefined) {
      filters.isRead = isRead === 'true';
    }

    const pagination = {
      page: page ? parseInt(page) : 1,
      limit: limit ? parseInt(limit) : 10
    };

    const result = await notificationService.getUserNotifications(userId, filters, pagination);
    res.status(200).json({
      success: true,
      message: 'Notifications retrieved successfully',
      data: result
    });
  }),

  getNotificationById: asyncHandler(async (req, res) => {
    const { id } = req.params;
    validateObjectId(id);

    const notification = await notificationService.getNotificationById(id);

    if (req.user.role !== 'admin' && req.user.role !== 'librarian' && notification.userId !== req.user.userId) {
      throw new ForbiddenError('Access denied: You do not own this notification');
    }

    res.status(200).json({
      success: true,
      message: 'Notification retrieved successfully',
      data: notification
    });
  }),

  markAsRead: asyncHandler(async (req, res) => {
    const { id } = req.params;
    validateObjectId(id);

    const notification = await notificationService.getNotificationById(id);
    if (notification.userId !== req.user.userId) {
      throw new ForbiddenError('Access denied: You can only read your own notifications');
    }

    const updated = await notificationService.markAsRead(id);
    res.status(200).json({
      success: true,
      message: 'Notification marked as read',
      data: updated
    });
  }),

  markAllAsRead: asyncHandler(async (req, res) => {
    const userId = req.user.userId;
    const result = await notificationService.markAllAsRead(userId);
    res.status(200).json({
      success: true,
      message: 'All notifications marked as read',
      data: result
    });
  }),


  deleteNotification: asyncHandler(async (req, res) => {
    const { id } = req.params;
    validateObjectId(id);

    const notification = await notificationService.getNotificationById(id);
    if (req.user.role !== 'admin' && req.user.role !== 'librarian' && notification.userId !== req.user.userId) {
      throw new ForbiddenError('Access denied: You can only delete your own notifications');
    }

    await notificationService.deleteNotification(id);
    res.status(200).json({
      success: true,
      message: 'Notification deleted successfully'
    });
  })
};
