import type { Request, Response, NextFunction } from "express";
import { prisma } from "../lib/prisma.js";
import {
  registerSchema,
  loginSchema,
  changePasswordSchema,
} from "../lib/validators.js";
import { hashPassword, comparePassword } from "../utils/password.js";
import { signToken, sanitizeUser } from "../utils/token.js";
import { AppError } from "../middleware/errorHandler.js";

export async function register(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const data = registerSchema.parse(req.body);
    const existing = await prisma.user.findUnique({
      where: { email: data.email },
    });
    if (existing) {
      throw new AppError(409, "Email already registered");
    }

    const hashed = await hashPassword(data.password);
    const user = await prisma.user.create({
      data: {
        name: data.name,
        email: data.email,
        password: hashed,
        address: data.address,
        role: "USER",
      },
    });

    const token = signToken(user.id, user.email, user.role);
    res.status(201).json({
      success: true,
      data: { user: sanitizeUser(user), token },
    });
  } catch (err) {
    next(err);
  }
}

export async function login(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const data = loginSchema.parse(req.body);
    const user = await prisma.user.findUnique({
      where: { email: data.email },
    });
    if (!user) {
      throw new AppError(401, "Invalid email or password");
    }

    const valid = await comparePassword(data.password, user.password);
    if (!valid) {
      throw new AppError(401, "Invalid email or password");
    }

    const token = signToken(user.id, user.email, user.role);
    res.json({
      success: true,
      data: { user: sanitizeUser(user), token },
    });
  } catch (err) {
    next(err);
  }
}

export async function logout(
  _req: Request,
  res: Response,
  _next: NextFunction
) {
  res.json({ success: true, message: "Logged out successfully" });
}

export async function getMe(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user!.userId },
    });
    if (!user) throw new AppError(404, "User not found");
    res.json({ success: true, data: sanitizeUser(user) });
  } catch (err) {
    next(err);
  }
}

export async function changePassword(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const data = changePasswordSchema.parse(req.body);
    const user = await prisma.user.findUnique({
      where: { id: req.user!.userId },
    });
    if (!user) throw new AppError(404, "User not found");

    const valid = await comparePassword(data.currentPassword, user.password);
    if (!valid) throw new AppError(400, "Current password is incorrect");

    const hashed = await hashPassword(data.newPassword);
    await prisma.user.update({
      where: { id: user.id },
      data: { password: hashed },
    });

    res.json({ success: true, message: "Password updated successfully" });
  } catch (err) {
    next(err);
  }
}
