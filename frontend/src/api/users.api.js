import { userClient } from './client';

// Admin/Librarian
export const getUsers   = (params)   => userClient.get('/users', { params });
export const getUser    = (id)       => userClient.get(`/users/${id}`);
export const updateUser = (id, data) => userClient.put(`/users/${id}`, data);
export const updateRole = (id, role) => userClient.patch(`/users/${id}/role`, { role });
export const deleteUser = (id)       => userClient.delete(`/users/${id}`);

// Self
export const getMe    = ()     => userClient.get('/users/me');
export const updateMe = (data) => userClient.put('/users/me', data);
