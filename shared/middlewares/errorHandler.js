import { logger } from '../utils/logger.js';

export const errorHandler = (err, req, res, next) => {
  err.statusCode = err.statusCode || 500;
  err.status = err.status || 'error';

  logger.error(`Error details: ${err.message}`, err.stack, {
    path: req.originalUrl,
    method: req.method,
  });

  if (process.env.NODE_ENV === 'development') {
    return res.status(err.statusCode).json({
      success: false,
      message: err.message,
      error: err.name || 'Error',
      stack: err.stack
    });
  }

  // Production response
  if (err.isOperational) {
    return res.status(err.statusCode).json({
      success: false,
      message: err.message,
      error: err.name || 'AppError'
    });
  }

  // Programming or other unknown errors: don't leak error details to user
  return res.status(500).json({
    success: false,
    message: 'Something went wrong on the server',
    error: 'InternalServerError'
  });
};
