import app from './src/app.js';
import { config } from './src/config/config.js';
import { connectDB } from './src/config/db.js';
import { logger } from '../shared/utils/logger.js';

const startServer = async () => {
  await connectDB(config.mongodbUri);

  const server = app.listen(config.port, () => {
    logger.info(`Notification Service is running on port ${config.port} in ${config.nodeEnv} mode`);
  });

  process.on('unhandledRejection', (err) => {
    logger.error('UNHANDLED REJECTION! Shutting down...', err);
    server.close(() => {
      process.exit(1);
    });
  });

  process.on('SIGTERM', () => {
    logger.info('SIGTERM RECEIVED. Shutting down gracefully');
    server.close(() => {
      logger.info('Process terminated!');
    });
  });
};

startServer();
