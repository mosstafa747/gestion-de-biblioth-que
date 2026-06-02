import { borrowClient } from './client';

// All borrows (admin/librarian)
export const getBorrows        = (params)   => borrowClient.get('/borrows', { params });

// Borrows by user ID (member's own)
export const getBorrowsByUser  = (userId, params) => borrowClient.get(`/borrows/user/${userId}`, { params });

// Single borrow
export const getBorrow         = (id)       => borrowClient.get(`/borrows/${id}`);

// Create borrow
export const createBorrow      = (data)     => borrowClient.post('/borrows', data);

// Return a book (PATCH /:id/return)
export const returnBorrow      = (id)       => borrowClient.patch(`/borrows/${id}/return`);

// Update status (admin/librarian)
export const updateBorrowStatus = (id, status) => borrowClient.patch(`/borrows/${id}/status`, { status });

// Overdue — filtered client-side from all borrows
export const getOverdueBorrows = () => borrowClient.get('/borrows').then((res) => {
  const payload = res.data?.data ?? res.data;
  const list = Array.isArray(payload) ? payload : (payload?.borrows || []);
  const now  = new Date();
  return {
    ...res,
    data: {
      ...res.data,
      data: list.filter((b) => (b.status === 'borrowed' || b.status === 'active') && b.dueDate && new Date(b.dueDate) < now),
    },
  };
});

// Overdue for a specific user
export const getMyOverdueBorrows = (userId) => borrowClient.get(`/borrows/user/${userId}`).then((res) => {
  const payload = res.data?.data ?? res.data;
  const list = Array.isArray(payload) ? payload : (payload?.borrows || []);
  const now  = new Date();
  return {
    ...res,
    data: {
      ...res.data,
      data: list.filter((b) => (b.status === 'borrowed' || b.status === 'active') && b.dueDate && new Date(b.dueDate) < now),
    },
  };
});
