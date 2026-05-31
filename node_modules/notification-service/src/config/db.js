import mongoose from 'mongoose';
import { logger } from '../../../shared/utils/logger.js';

export const connectDB = async (mongodbUri) => {
  try {
    const conn = await mongoose.connect(mongodbUri);
    logger.info(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    logger.error('Error connecting to notification MongoDB:', error);
    process.exit(1);
  }
};
