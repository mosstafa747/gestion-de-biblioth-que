import mongoose from 'mongoose';
import { borrowService } from '../services/borrow.service.js';
import { createBorrowSchema, updateStatusSchema } from '../validators/borrow.validator.js';
import { BadRequestError, ForbiddenError } from '../../../shared/errors/AppError.js';
import { asyncHandler } from '../../../shared/utils/asyncHandler.js';

const validateObjectId = (id) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new BadRequestError('Invalid ID format');
  }
};

export const borrowController = {
  createBorrow: asyncHandler(async (req, res) => {
    const { bookId, userId: bodyUserId, dueDate } = createBorrowSchema.parse(req.body);
    
    let userId = req.user.userId;
    if (bodyUserId && bodyUserId !== req.user.userId) {
      if (req.user.role !== 'admin' && req.user.role !== 'librarian') {
        throw new ForbiddenError('You can only borrow books for yourself');
      }
      userId = bodyUserId;
    }
    
    validateObjectId(bookId);
    validateObjectId(userId);

    const borrow = await borrowService.createBorrow(userId, bookId, dueDate);
    res.status(201).json({
      success: true,
      message: 'Book borrowed successfully',
      data: borrow
    });
  }),

  returnBorrow: asyncHandler(async (req, res) => {
    const { id } = req.params;
    validateObjectId(id);

    if (req.user.role !== 'admin' && req.user.role !== 'librarian') {
      const borrow = await borrowService.getBorrowById(id);
      if (borrow.userId !== req.user.userId) {
        throw new ForbiddenError('You do not have permission to return this borrow record');
      }
    }

    const borrow = await borrowService.returnBorrow(id);
    res.status(200).json({
      success: true,
      message: 'Book returned successfully',
      data: borrow
    });
  }),

  getBorrowById: asyncHandler(async (req, res) => {
    const { id } = req.params;
    validateObjectId(id);

    const borrow = await borrowService.getBorrowById(id);

    if (req.user.role !== 'admin' && req.user.role !== 'librarian' && borrow.userId !== req.user.userId) {
      throw new ForbiddenError('Access denied: You do not own this borrow record');
    }

    res.status(200).json({
      success: true,
      message: 'Borrow record retrieved successfully',
      data: borrow
    });
  }),

  getBorrowsByUser: asyncHandler(async (req, res) => {
    const { userId } = req.params;
    const { page, limit } = req.query;
    validateObjectId(userId);

    if (req.user.role !== 'admin' && req.user.role !== 'librarian' && userId !== req.user.userId) {
      throw new ForbiddenError('Access denied: Cannot fetch borrows of other users');
    }

    const pagination = {
      page: page ? parseInt(page) : 1,
      limit: limit ? parseInt(limit) : 10
    };

    const result = await borrowService.getBorrowsByUser(userId, pagination);
    res.status(200).json({
      success: true,
      message: 'User borrows retrieved successfully',
      data: result
    });
  }),

  getAllBorrows: asyncHandler(async (req, res) => {
    const { page, limit, status, userId, bookId } = req.query;

    const filters = { status, userId, bookId };
    const pagination = {
      page: page ? parseInt(page) : 1,
      limit: limit ? parseInt(limit) : 10
    };

    const result = await borrowService.getAllBorrows(filters, pagination);
    res.status(200).json({
      success: true,
      message: 'All borrows retrieved successfully',
      data: result
    });
  }),

  updateStatus: asyncHandler(async (req, res) => {
    const { id } = req.params;
    validateObjectId(id);

    const { status } = updateStatusSchema.parse(req.body);
    const updatedBorrow = await borrowService.updateStatus(id, status);

    res.status(200).json({
      success: true,
      message: 'Borrow record status updated successfully',
      data: updatedBorrow
    });
  })
};
