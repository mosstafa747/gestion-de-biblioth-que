import bcrypt from 'bcryptjs';
import { User } from '../models/User.js';
import { BadRequestError, NotFoundError } from '../../../shared/errors/AppError.js';

export const userService = {
  createUser: async (userData) => {
    const existingUser = await User.findOne({ email: userData.email.toLowerCase() });
    if (existingUser) {
      throw new BadRequestError('Email is already registered');
    }

    let passwordHash = userData.passwordHash;
    if (userData.password) {
      const salt = await bcrypt.genSalt(10);
      passwordHash = await bcrypt.hash(userData.password, salt);
    }

    if (!passwordHash) {
      throw new BadRequestError('Password or passwordHash is required');
    }

    const newUser = new User({
      name: userData.name,
      email: userData.email,
      passwordHash,
      role: userData.role || 'member',
      phone: userData.phone,
      address: userData.address
    });

    return await newUser.save();
  },

  getUserById: async (id) => {
    const user = await User.findById(id);
    if (!user) {
      throw new NotFoundError('User not found');
    }
    return user;
  },

  getUserByEmail: async (email, includePassword = false) => {
    let query = User.findOne({ email: email.toLowerCase() });
    if (includePassword) {
      query = query.select('+passwordHash');
    }
    const user = await query;
    if (!user) {
      throw new NotFoundError('User not found');
    }
    return user;
  },

  getAllUsers: async (filters = {}, pagination = {}) => {
    const { search, role, isActive } = filters;
    const { page = 1, limit = 10 } = pagination;

    const query = {};

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }

    if (role) {
      query.role = role;
    }

    if (isActive !== undefined) {
      query.isActive = isActive;
    }

    const skip = (page - 1) * limit;

    const [users, total] = await Promise.all([
      User.find(query).skip(skip).limit(limit).sort({ createdAt: -1 }),
      User.countDocuments(query)
    ]);

    return {
      users,
      total,
      page: Number(page),
      limit: Number(limit),
      totalPages: Math.ceil(total / limit)
    };
  },

  updateUser: async (id, updateData) => {
    const user = await User.findById(id);
    if (!user) {
      throw new NotFoundError('User not found');
    }

    if (updateData.email && updateData.email.toLowerCase() !== user.email) {
      const emailExists = await User.findOne({ email: updateData.email.toLowerCase() });
      if (emailExists) {
        throw new BadRequestError('Email is already in use');
      }
    }

    Object.assign(user, updateData);
    return await user.save();
  },

  updateRole: async (id, role) => {
    const user = await User.findById(id);
    if (!user) {
      throw new NotFoundError('User not found');
    }

    user.role = role;
    return await user.save();
  },

  deleteUser: async (id, softDelete = true) => {
    const user = await User.findById(id);
    if (!user) {
      throw new NotFoundError('User not found');
    }

    if (softDelete) {
      user.isActive = false;
      return await user.save();
    } else {
      return await User.findByIdAndDelete(id);
    }
  }
};
