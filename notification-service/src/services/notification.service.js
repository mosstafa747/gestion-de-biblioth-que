import { Notification } from '../models/Notification.js';
import { NotFoundError } from '../../../shared/errors/AppError.js';

export const notificationService = {
  createNotification: async (data) => {
    const notification = new Notification(data);
    return await notification.save();
  },

  getUserNotifications: async (userId, filters = {}, pagination = {}) => {
    const { isRead } = filters;
    const { page = 1, limit = 10 } = pagination;

    const query = { userId };
    if (isRead !== undefined) {
      query.isRead = isRead;
    }

    const skip = (page - 1) * limit;

    const [notifications, total] = await Promise.all([
      Notification.find(query).skip(skip).limit(limit).sort({ createdAt: -1 }),
      Notification.countDocuments(query)
    ]);

    return {
      notifications,
      total,
      page: Number(page),
      limit: Number(limit),
      totalPages: Math.ceil(total / limit)
    };
  },

  getNotificationById: async (id) => {
    const notification = await Notification.findById(id);
    if (!notification) {
      throw new NotFoundError('Notification not found');
    }
    return notification;
  },

  markAsRead: async (id) => {
    const notification = await Notification.findById(id);
    if (!notification) {
      throw new NotFoundError('Notification not found');
    }

    notification.isRead = true;
    return await notification.save();
  },

  markAllAsRead: async (userId) => {
    return await Notification.updateMany(
      { userId, isRead: false },
      { $set: { isRead: true } }
    );
  },

  deleteNotification: async (id) => {
    const notification = await Notification.findById(id);
    if (!notification) {
      throw new NotFoundError('Notification not found');
    }
    return await Notification.findByIdAndDelete(id);
  }
};
