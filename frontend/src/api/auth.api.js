import { authClient } from './client';

export const login    = (data) => authClient.post('/auth/login', data);
export const register = (data) => authClient.post('/auth/register', data);
export const getMe    = ()     => authClient.get('/auth/me');
export const refresh  = ()     => authClient.post('/auth/refresh');
export const logout   = ()     => authClient.post('/auth/logout');
