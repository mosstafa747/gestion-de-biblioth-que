import { Book } from '../models/Book.js';
import { BadRequestError, NotFoundError } from '../../../shared/errors/AppError.js';

export const bookService = {
  createBook: async (bookData) => {
    const existingBook = await Book.findOne({ ISBN: bookData.ISBN.trim() });
    if (existingBook) {
      throw new BadRequestError('Book with this ISBN already exists');
    }

    const newBook = new Book(bookData);
    return await newBook.save();
  },

  getBookById: async (id) => {
    const book = await Book.findById(id);
    if (!book) {
      throw new NotFoundError('Book not found');
    }
    return book;
  },

  getAllBooks: async (filters = {}, pagination = {}) => {
    const { search, category, author, availableOnly } = filters;
    const { page = 1, limit = 10 } = pagination;

    const query = {};

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { author: { $regex: search, $options: 'i' } },
        { ISBN: { $regex: search, $options: 'i' } }
      ];
    }

    if (category) {
      query.category = { $regex: category, $options: 'i' };
    }

    if (author) {
      query.author = { $regex: author, $options: 'i' };
    }

    if (availableOnly === true || availableOnly === 'true') {
      query.availableCopies = { $gt: 0 };
    }

    const skip = (page - 1) * limit;

    const [books, total] = await Promise.all([
      Book.find(query).skip(skip).limit(limit).sort({ createdAt: -1 }),
      Book.countDocuments(query)
    ]);

    return {
      books,
      total,
      page: Number(page),
      limit: Number(limit),
      totalPages: Math.ceil(total / limit)
    };
  },

  updateBook: async (id, updateData) => {
    const book = await Book.findById(id);
    if (!book) {
      throw new NotFoundError('Book not found');
    }

    if (updateData.ISBN && updateData.ISBN !== book.ISBN) {
      const isbnExists = await Book.findOne({ ISBN: updateData.ISBN });
      if (isbnExists) {
        throw new BadRequestError('ISBN is already in use by another book');
      }
    }

    if (updateData.quantity !== undefined && updateData.quantity !== book.quantity) {
      const difference = updateData.quantity - book.quantity;
      const targetAvailable = book.availableCopies + difference;
      
      if (targetAvailable < 0) {
        throw new BadRequestError('Cannot reduce total quantity below currently borrowed copies');
      }
      
      if (updateData.availableCopies === undefined) {
        updateData.availableCopies = targetAvailable;
      }
    }

    Object.assign(book, updateData);
    return await book.save();
  },

  updateStock: async (id, action, count = 1) => {
    const book = await Book.findById(id);
    if (!book) {
      throw new NotFoundError('Book not found');
    }

    if (action === 'decrement') {
      if (book.availableCopies < count) {
        throw new BadRequestError('Not enough available copies to borrow');
      }
      book.availableCopies -= count;
    } else if (action === 'increment') {
      if (book.availableCopies + count > book.quantity) {
        book.availableCopies = Math.min(book.availableCopies + count, book.quantity);
      } else {
        book.availableCopies += count;
      }
    }

    return await book.save();
  },

  deleteBook: async (id) => {
    const book = await Book.findById(id);
    if (!book) {
      throw new NotFoundError('Book not found');
    }
    
    if (book.availableCopies < book.quantity) {
      throw new BadRequestError('Cannot delete book while copies are currently borrowed');
    }

    return await Book.findByIdAndDelete(id);
  }
};
