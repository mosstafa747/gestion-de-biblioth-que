import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, '../../.env') });

export const config = {
  port: process.env.PORT || 5004,
  mongodbUri: process.env.MONGODB_URI || 'mongodb://localhost:27017/borrow_db',
  jwtSecret: process.env.JWT_SECRET || 'fallback_secret',
  internalServiceKey: process.env.INTERNAL_SERVICE_KEY || 'fallback_internal_key',
  bookServiceUrl: process.env.BOOK_SERVICE_URL || 'http://localhost:5003',
  notificationServiceUrl: process.env.NOTIFICATION_SERVICE_URL || 'http://localhost:5005',
  nodeEnv: process.env.NODE_ENV || 'development'
};
