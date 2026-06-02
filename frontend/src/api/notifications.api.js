import { notificationClient } from './client';

export const getNotifications = ()   => notificationClient.get('/notifications');
export const markRead         = (id) => notificationClient.patch(`/notifications/${id}/read`);
export const markAllRead      = ()   => notificationClient.patch('/notifications/read-all');
