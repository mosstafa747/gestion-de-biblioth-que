import axios from 'axios';
import { Borrow } from '../models/Borrow.js';
import { config } from '../config/config.js';
import { BadRequestError, NotFoundError } from '../../../shared/errors/AppError.js';
import { logger } from '../../../shared/utils/logger.js';

const bookServiceClient = axios.create({
  baseURL: config.bookServiceUrl,
  headers: {
    'x-internal-key': config.internalServiceKey,
    'Content-Type': 'application/json'
  }
});

const notificationServiceClient = axios.create({
  baseURL: config.notificationServiceUrl,
  headers: {
    'x-internal-key': config.internalServiceKey,
    'Content-Type': 'application/json'
  }
});

export const borrowService = {
  createBorrow: async (userId, bookId, customDueDate) => {
    let book;
    try {
      const response = await bookServiceClient.get(`/books/${bookId}`);
      book = response.data.data;
    } catch (error) {
      logger.error(`Failed to fetch book ${bookId} from book-service:`, error.message);
      throw new NotFoundError('Book not found or book-service is unavailable');
    }

    if (book.availableCopies <= 0) {
      throw new BadRequestError('No copies of this book are currently available');
    }

    const activeBorrow = await Borrow.findOne({
      userId,
      bookId,
      status: { $in: ['borrowed', 'overdue'] }
    });

    if (activeBorrow) {
      throw new BadRequestError('You already have an active borrow for this book');
    }

    const borrowDate = new Date();
    const dueDate = customDueDate ? new Date(customDueDate) : new Date(borrowDate.getTime() + 14 * 24 * 60 * 60 * 1000);

    const borrow = new Borrow({
      userId,
      bookId,
      borrowDate,
      dueDate,
      status: 'borrowed'
    });

    const savedBorrow = await borrow.save();

    try {
      await bookServiceClient.patch(`/books/${bookId}/stock`, {
        action: 'decrement',
        count: 1
      });
    } catch (error) {
      logger.error(`Failed to update book stock for ${bookId}:`, error.message);
      await Borrow.findByIdAndDelete(savedBorrow._id);
      throw new BadRequestError(error.response?.data?.message || 'Failed to update book inventory');
    }

    notificationServiceClient.post('/notifications', {
      userId,
      type: 'borrow_created',
      title: 'Book Borrowed',
      message: `You have successfully borrowed "${book.title}". Please return it by ${dueDate.toDateString()}.`,
      channel: 'in-app',
      metadata: { borrowId: savedBorrow._id.toString(), bookId }
    }).catch(err => {
      logger.warn(`Failed to send borrow notification: ${err.message}`);
    });

    return savedBorrow;
  },

  returnBorrow: async (id) => {
    const borrow = await Borrow.findById(id);
    if (!borrow) {
      throw new NotFoundError('Borrow record not found');
    }

    if (borrow.status === 'returned') {
      throw new BadRequestError('This book has already been returned');
    }

    const returnDate = new Date();
    
    let fineAmount = 0;
    if (returnDate > borrow.dueDate) {
      const msPerDay = 24 * 60 * 60 * 1000;
      const daysOverdue = Math.ceil((returnDate.getTime() - borrow.dueDate.getTime()) / msPerDay);
      fineAmount = daysOverdue * 1;
    }

    borrow.returnDate = returnDate;
    borrow.status = 'returned';
    borrow.fineAmount = fineAmount;

    const updatedBorrow = await borrow.save();

    try {
      await bookServiceClient.patch(`/books/${borrow.bookId}/stock`, {
        action: 'increment',
        count: 1
      });
    } catch (error) {
      logger.error(`CRITICAL: Failed to increment stock for book ${borrow.bookId} on return:`, error.message);
    }

    let bookTitle = 'Borrowed Book';
    try {
      const response = await bookServiceClient.get(`/books/${borrow.bookId}`);
      bookTitle = response.data.data.title;
    } catch (error) {
      logger.warn(`Failed to fetch book title for notification: ${error.message}`);
    }

    notificationServiceClient.post('/notifications', {
      userId: borrow.userId,
      type: 'book_returned',
      title: 'Book Returned',
      message: `You returned "${bookTitle}". Fine: $${fineAmount}.`,
      channel: 'in-app',
      metadata: { borrowId: borrow._id.toString(), bookId: borrow.bookId, fineAmount }
    }).catch(err => {
      logger.warn(`Failed to send return notification: ${err.message}`);
    });

    return updatedBorrow;
  },

  getBorrowById: async (id) => {
    const borrow = await Borrow.findById(id);
    if (!borrow) {
      throw new NotFoundError('Borrow record not found');
    }
    return borrow;
  },

  getBorrowsByUser: async (userId, pagination = {}) => {
    const { page = 1, limit = 10 } = pagination;
    const skip = (page - 1) * limit;

    const [borrows, total] = await Promise.all([
      Borrow.find({ userId }).skip(skip).limit(limit).sort({ createdAt: -1 }),
      Borrow.countDocuments({ userId })
    ]);

    return {
      borrows,
      total,
      page: Number(page),
      limit: Number(limit),
      totalPages: Math.ceil(total / limit)
    };
  },

  getAllBorrows: async (filters = {}, pagination = {}) => {
    const { status, userId, bookId } = filters;
    const { page = 1, limit = 10 } = pagination;

    const query = {};
    if (status) query.status = status;
    if (userId) query.userId = userId;
    if (bookId) query.bookId = bookId;

    const skip = (page - 1) * limit;

    const [borrows, total] = await Promise.all([
      Borrow.find(query).skip(skip).limit(limit).sort({ createdAt: -1 }),
      Borrow.countDocuments(query)
    ]);

    return {
      borrows,
      total,
      page: Number(page),
      limit: Number(limit),
      totalPages: Math.ceil(total / limit)
    };
  },

  updateStatus: async (id, status) => {
    const borrow = await Borrow.findById(id);
    if (!borrow) {
      throw new NotFoundError('Borrow record not found');
    }

    borrow.status = status;
    return await borrow.save();
  }
};
