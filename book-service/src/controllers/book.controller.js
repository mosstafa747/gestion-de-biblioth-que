import mongoose from 'mongoose';
import { bookService } from '../services/book.service.js';
import { createBookSchema, updateBookSchema, updateStockSchema } from '../validators/book.validator.js';
import { BadRequestError } from '../../../shared/errors/AppError.js';
import { asyncHandler } from '../../../shared/utils/asyncHandler.js';

const validateObjectId = (id) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new BadRequestError('Invalid Book ID format');
  }
};

export const bookController = {
  createBook: asyncHandler(async (req, res) => {
    const validatedData = createBookSchema.parse(req.body);
    const book = await bookService.createBook(validatedData);
    res.status(201).json({
      success: true,
      message: 'Book created successfully',
      data: book
    });
  }),

  getBookById: asyncHandler(async (req, res) => {
    const { id } = req.params;
    validateObjectId(id);

    const book = await bookService.getBookById(id);
    res.status(200).json({
      success: true,
      message: 'Book retrieved successfully',
      data: book
    });
  }),

  getAllBooks: asyncHandler(async (req, res) => {
    const { page, limit, search, category, author, availableOnly } = req.query;

    const filters = { search, category, author, availableOnly };
    const pagination = {
      page: page ? parseInt(page) : 1,
      limit: limit ? parseInt(limit) : 10
    };

    const result = await bookService.getAllBooks(filters, pagination);
    res.status(200).json({
      success: true,
      message: 'Books retrieved successfully',
      data: result
    });
  }),

  updateBook: asyncHandler(async (req, res) => {
    const { id } = req.params;
    validateObjectId(id);

    const validatedData = updateBookSchema.parse(req.body);
    const updatedBook = await bookService.updateBook(id, validatedData);
    res.status(200).json({
      success: true,
      message: 'Book updated successfully',
      data: updatedBook
    });
  }),

  updateStock: asyncHandler(async (req, res) => {
    const { id } = req.params;
    validateObjectId(id);

    const { action, count } = updateStockSchema.parse(req.body);
    const updatedBook = await bookService.updateStock(id, action, count || 1);
    
    res.status(200).json({
      success: true,
      message: `Book stock ${action}ed successfully`,
      data: updatedBook
    });
  }),

  deleteBook: asyncHandler(async (req, res) => {
    const { id } = req.params;
    validateObjectId(id);

    await bookService.deleteBook(id);
    res.status(200).json({
      success: true,
      message: 'Book deleted successfully'
    });
  })
};
