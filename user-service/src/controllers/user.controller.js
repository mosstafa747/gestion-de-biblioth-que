import mongoose from 'mongoose';
import { userService } from '../services/user.service.js';
import { createUserSchema, updateUserSchema, updateRoleSchema } from '../validators/user.validator.js';
import { BadRequestError } from '../../../shared/errors/AppError.js';
import { asyncHandler } from '../../../shared/utils/asyncHandler.js';

const validateObjectId = (id) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new BadRequestError('Invalid User ID format');
  }
};

export const userController = {
  createUser: asyncHandler(async (req, res) => {
    const validatedData = createUserSchema.parse(req.body);
    const user = await userService.createUser(validatedData);
    res.status(201).json({
      success: true,
      message: 'User created successfully',
      data: user
    });
  }),

  getUserById: asyncHandler(async (req, res) => {
    const { id } = req.params;
    validateObjectId(id);

    const user = await userService.getUserById(id);
    res.status(200).json({
      success: true,
      message: 'User retrieved successfully',
      data: user
    });
  }),

  getUserByEmailInternal: asyncHandler(async (req, res) => {
    const { email } = req.params;
    if (!email) {
      throw new BadRequestError('Email parameter is required');
    }

    const user = await userService.getUserByEmail(email, true);
    const userObj = user.toObject();
    
    res.status(200).json({
      success: true,
      message: 'User retrieved successfully',
      data: {
        ...userObj,
        passwordHash: user.passwordHash
      }
    });
  }),

  getAllUsers: asyncHandler(async (req, res) => {
    const { page, limit, search, role, isActive } = req.query;

    const filters = { search, role };
    if (isActive !== undefined) {
      filters.isActive = isActive === 'true';
    }

    const pagination = {
      page: page ? parseInt(page) : 1,
      limit: limit ? parseInt(limit) : 10
    };

    const result = await userService.getAllUsers(filters, pagination);
    res.status(200).json({
      success: true,
      message: 'Users retrieved successfully',
      data: result
    });
  }),

  updateUser: asyncHandler(async (req, res) => {
    const { id } = req.params;
    validateObjectId(id);

    const validatedData = updateUserSchema.parse(req.body);
    const updatedUser = await userService.updateUser(id, validatedData);
    res.status(200).json({
      success: true,
      message: 'User updated successfully',
      data: updatedUser
    });
  }),

  updateRole: asyncHandler(async (req, res) => {
    const { id } = req.params;
    validateObjectId(id);

    const { role } = updateRoleSchema.parse(req.body);
    const updatedUser = await userService.updateRole(id, role);
    res.status(200).json({
      success: true,
      message: 'User role updated successfully',
      data: updatedUser
    });
  }),

  deleteUser: asyncHandler(async (req, res) => {
    const { id } = req.params;
    validateObjectId(id);

    const isSoft = req.query.soft !== 'false';
    const deletedUser = await userService.deleteUser(id, isSoft);
    res.status(200).json({
      success: true,
      message: isSoft ? 'User deactivated (soft deleted) successfully' : 'User deleted permanently',
      data: deletedUser
    });
  }),

  getMe: asyncHandler(async (req, res) => {
    const userId = req.user.userId;
    validateObjectId(userId);

    const user = await userService.getUserById(userId);
    res.status(200).json({
      success: true,
      message: 'Profile retrieved successfully',
      data: user
    });
  }),

  updateMe: asyncHandler(async (req, res) => {
    const userId = req.user.userId;
    validateObjectId(userId);

    const validatedData = updateUserSchema.parse(req.body);
    delete validatedData.isActive;

    const updatedUser = await userService.updateUser(userId, validatedData);
    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      data: updatedUser
    });
  })
};
