import jwt from 'jsonwebtoken';
import { UnauthorizedError, ForbiddenError } from '../errors/AppError.js';

export const authenticateJWT = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next(new UnauthorizedError('Access token is missing or invalid'));
  }

  const token = authHeader.split(' ')[1];
  const secret = process.env.JWT_SECRET || 'fallback_secret';

  jwt.verify(token, secret, (err, decoded) => {
    if (err) {
      console.error('[JWT VERIFICATION ERROR] Failed to verify token:', err.message, 'Secret:', secret);
      return next(new UnauthorizedError('Access token is invalid or expired'));
    }
    req.user = {
      ...decoded,
      userId: decoded.userId || decoded._id,
      _id: decoded._id || decoded.userId
    };
    next();
  });
};

export const authorizeRoles = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return next(new ForbiddenError('You do not have permission to perform this action'));
    }
    next();
  };
};

export const authenticateInternal = (req, res, next) => {
  const internalKey = req.headers['x-internal-key'];
  const expectedKey = process.env.INTERNAL_SERVICE_KEY || 'fallback_internal_key';

  if (!internalKey || internalKey !== expectedKey) {
    return next(new ForbiddenError('Access denied: Internal service key mismatch'));
  }
  next();
};
