import mongoose from 'mongoose';

const bookSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Book title is required'],
      trim: true,
      index: true
    },
    author: {
      type: String,
      required: [true, 'Author name is required'],
      trim: true,
      index: true
    },
    ISBN: {
      type: String,
      required: [true, 'ISBN is required'],
      unique: true,
      trim: true,
      index: true
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      trim: true,
      index: true
    },
    description: {
      type: String,
      trim: true
    },
    quantity: {
      type: Number,
      required: [true, 'Quantity is required'],
      min: [0, 'Quantity cannot be negative'],
      default: 0
    },
    availableCopies: {
      type: Number,
      required: [true, 'Available copies is required'],
      min: [0, 'Available copies cannot be negative'],
      default: 0
    },
    publishedYear: {
      type: Number,
      min: [1000, 'Invalid year'],
      max: [new Date().getFullYear() + 1, 'Invalid year']
    },
    language: {
      type: String,
      default: 'English',
      trim: true
    },
    coverImageUrl: {
      type: String,
      trim: true
    }
  },
  {
    timestamps: true
  }
);

bookSchema.pre('save', function (next) {
  // If is new and availableCopies wasn't set, default to quantity
  if (this.isNew && this.isModified('quantity') && !this.isModified('availableCopies')) {
    this.availableCopies = this.quantity;
  }
  
  if (this.availableCopies > this.quantity) {
    next(new Error('Available copies cannot exceed total quantity'));
  } else {
    next();
  }
});

export const Book = mongoose.model('Book', bookSchema);
