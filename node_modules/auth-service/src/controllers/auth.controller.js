import { authService } from '../services/auth.service.js';
import { registerSchema, loginSchema, refreshSchema } from '../validators/auth.validator.js';
import { asyncHandler } from '../../../shared/utils/asyncHandler.js';

export const authController = {
  register: asyncHandler(async (req, res) => {
    const validatedData = registerSchema.parse(req.body);
    const user = await authService.register(validatedData);
    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      data: user
    });
  }),

  login: asyncHandler(async (req, res) => {
    const { email, password } = loginSchema.parse(req.body);
    const result = await authService.login(email, password);
    res.status(200).json({
      success: true,
      message: 'Login successful',
      data: result
    });
  }),

  refresh: asyncHandler(async (req, res) => {
    const { refreshToken } = refreshSchema.parse(req.body);
    const result = await authService.refresh(refreshToken);
    res.status(200).json({
      success: true,
      message: 'Token refreshed successfully',
      data: result
    });
  }),

  logout: asyncHandler(async (req, res) => {
    const { refreshToken } = refreshSchema.parse(req.body);
    await authService.logout(refreshToken);
    res.status(200).json({
      success: true,
      message: 'Logged out successfully'
    });
  }),

  getMe: asyncHandler(async (req, res) => {
    res.status(200).json({
      success: true,
      message: 'Token info retrieved successfully',
      data: req.user
    });
  })
};
