import { bookClient } from './client';

export const getBooks   = (params)    => bookClient.get('/books', { params });
export const getBook    = (id)        => bookClient.get(`/books/${id}`);
export const createBook = (data)      => bookClient.post('/books', data);
export const updateBook = (id, data)  => bookClient.put(`/books/${id}`, data);
export const deleteBook = (id)        => bookClient.delete(`/books/${id}`);
