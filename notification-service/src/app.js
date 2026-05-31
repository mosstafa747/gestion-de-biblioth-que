import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import notificationRoutes from './routes/notification.routes.js';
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
    message: 'Notification Service is healthy',
    timestamp: new Date()
  });
});

// Service routes
app.use('/notifications', notificationRoutes);

// Centralized error handler
app.use(errorHandler);

export default app;
