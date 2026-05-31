import { notificationClient } from './client';

export const getNotifications = ()   => notificationClient.get('/notifications');
export const markRead         = (id) => notificationClient.put(`/notifications/${id}/read`);
export const markAllRead      = ()   => notificationClient.put('/notifications/read-all');
