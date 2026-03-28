import prisma from '../lib/prisma.js';
import asyncHandler from '../utils/asyncHandler.js';
import AppError from '../utils/AppError.js';

/**
 * GET /api/user/profile
 */
export const getProfile = asyncHandler(async (req, res) => {
  const user = await prisma.user.findUnique({
    where: { id: req.user.id },
    select: { id: true, email: true, name: true, role: true, createdAt: true, updatedAt: true },
  });

  res.status(200).json({
    success: true,
    data: { user },
  });
});

/**
 * PUT /api/user/profile
 */
export const updateProfile = asyncHandler(async (req, res) => {
  const { name, email } = req.body;
  const data = {};

  if (name !== undefined) data.name = name;
  if (email !== undefined) {
    const exists = await prisma.user.findUnique({ where: { email } });
    if (exists && exists.id !== req.user.id) {
      throw new AppError('Email already in use.', 409);
    }
    data.email = email;
  }

  const user = await prisma.user.update({
    where: { id: req.user.id },
    data,
    select: { id: true, email: true, name: true, role: true, createdAt: true, updatedAt: true },
  });

  res.status(200).json({
    success: true,
    message: 'Profile updated successfully.',
    data: { user },
  });
});
