import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, '../../.env') });

export const config = {
  port: process.env.PORT || 5002,
  mongodbUri: process.env.MONGODB_URI || 'mongodb://localhost:27017/user_db',
  jwtSecret: process.env.JWT_SECRET || 'fallback_secret',
  internalServiceKey: process.env.INTERNAL_SERVICE_KEY || 'fallback_internal_key',
  nodeEnv: process.env.NODE_ENV || 'development'
};
