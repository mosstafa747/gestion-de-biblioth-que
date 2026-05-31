import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import bookRoutes from './routes/book.routes.js';
import { errorHandler } from '../../shared/middlewares/errorHandler.js';

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health Check
app.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Book Service is healthy',
    timestamp: new Date()
  });
});

// Service routes
app.use('/books', bookRoutes);

// Centralized error handler
app.use(errorHandler);

export default app;
