import mongoose from 'mongoose';

const borrowSchema = new mongoose.Schema(
  {
    userId: {
      type: String,
      required: [true, 'User ID is required'],
      index: true
    },
    bookId: {
      type: String,
      required: [true, 'Book ID is required'],
      index: true
    },
    borrowDate: {
      type: Date,
      required: true,
      default: Date.now
    },
    dueDate: {
      type: Date,
      required: [true, 'Due date is required']
    },
    returnDate: {
      type: Date
    },
    status: {
      type: String,
      enum: ['pending', 'borrowed', 'returned', 'overdue', 'cancelled'],
      default: 'borrowed',
      index: true
    },
    fineAmount: {
      type: Number,
      default: 0,
      min: [0, 'Fine amount cannot be negative']
    }
  },
  {
    timestamps: true
  }
);

export const Borrow = mongoose.model('Borrow', borrowSchema);
