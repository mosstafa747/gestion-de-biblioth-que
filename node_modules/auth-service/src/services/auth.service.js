import axios from 'axios';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { config } from '../config/config.js';
import { RefreshToken } from '../models/RefreshToken.js';
import { UnauthorizedError, BadRequestError } from '../../../shared/errors/AppError.js';
import { logger } from '../../../shared/utils/logger.js';

// Setup internal axios client with security header
const userServiceClient = axios.create({
  baseURL: config.userServiceUrl,
  headers: {
    'x-internal-key': config.internalServiceKey,
    'Content-Type': 'application/json'
  }
});

const generateAccessToken = (payload) => {
  return jwt.sign(payload, config.jwtSecret, {
    expiresIn: config.jwtAccessExpiresIn
  });
};

const generateRefreshToken = async (user) => {
  const token = jwt.sign(
    { _id: user._id, name: user.name, email: user.email, role: user.role },
    config.jwtRefreshSecret,
    { expiresIn: config.jwtRefreshExpiresIn }
  );

  const decoded = jwt.decode(token);
  const expiresAt = new Date(decoded.exp * 1000);

  await RefreshToken.create({
    token,
    userId: user._id,
    expiresAt
  });

  return token;
};

export const authService = {
  register: async (userData) => {
    try {
      const response = await userServiceClient.post('/users/internal', userData);
      const user = response.data.data;
      
      logger.info(`User registered successfully through user-service: ${user._id}`);
      return user;
    } catch (error) {
      logger.error('Error during registration inside auth-service:', error.message);
      if (error.response && error.response.data) {
        throw new BadRequestError(error.response.data.message || 'Registration failed');
      }
      throw error;
    }
  },

  login: async (email, password) => {
    let user;
    try {
      const response = await userServiceClient.get(`/users/internal/by-email/${encodeURIComponent(email)}`);
      user = response.data.data;
    } catch (error) {
      logger.error('User lookup failed inside auth-service:', error.message);
      throw new UnauthorizedError('Invalid email or password');
    }

    if (!user || !user.isActive) {
      throw new UnauthorizedError('Account is inactive or disabled');
    }

    const isPasswordMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isPasswordMatch) {
      throw new UnauthorizedError('Invalid email or password');
    }

    const tokenPayload = {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role
    };

    const accessToken = generateAccessToken(tokenPayload);
    const refreshToken = await generateRefreshToken(user);

    logger.info(`User logged in successfully: ${user._id}`);
    
    return {
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      },
      accessToken,
      refreshToken
    };
  },

  refresh: async (token) => {
    const storedToken = await RefreshToken.findOne({ token });
    if (!storedToken) {
      throw new UnauthorizedError('Refresh token is invalid or revoked');
    }

    try {
      const decoded = jwt.verify(token, config.jwtRefreshSecret);
      
      const accessToken = generateAccessToken({
        _id: decoded._id,
        name: decoded.name,
        email: decoded.email,
        role: decoded.role
      });

      return { accessToken };
    } catch (error) {
      await RefreshToken.deleteOne({ token });
      throw new UnauthorizedError('Refresh token is invalid or expired');
    }
  },

  logout: async (token) => {
    const result = await RefreshToken.deleteOne({ token });
    if (result.deletedCount === 0) {
      throw new BadRequestError('Invalid refresh token or already logged out');
    }
  }
};
