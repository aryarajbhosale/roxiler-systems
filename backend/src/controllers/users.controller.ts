import type { Request, Response, NextFunction } from "express";
import { Prisma } from "@prisma/client";
import { prisma } from "../lib/prisma.js";
import { createUserSchema, updateUserSchema } from "../lib/validators.js";
import { hashPassword } from "../utils/password.js";
import { sanitizeUser } from "../utils/token.js";
import { AppError } from "../middleware/errorHandler.js";
import { paramId } from "../utils/params.js";

export async function listUsers(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const {
      search = "",
      role,
      sortBy = "createdAt",
      sortOrder = "desc",
      page = "1",
      limit = "20",
    } = req.query;

    const pageNum = Math.max(1, parseInt(String(page), 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(String(limit), 10) || 20));
    const skip = (pageNum - 1) * limitNum;

    const where: Prisma.UserWhereInput = {};
    if (search) {
      where.OR = [
        { name: { contains: String(search), mode: "insensitive" } },
        { email: { contains: String(search), mode: "insensitive" } },
        { address: { contains: String(search), mode: "insensitive" } },
      ];
    }
    if (role && ["ADMIN", "USER", "STORE_OWNER"].includes(String(role))) {
      where.role = role as Prisma.EnumRoleFilter["equals"];
    }

    const allowedSort = ["name", "email", "role", "createdAt"] as const;
    const sortField = allowedSort.includes(sortBy as (typeof allowedSort)[number])
      ? (sortBy as (typeof allowedSort)[number])
      : "createdAt";
    const order = sortOrder === "asc" ? "asc" : "desc";

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        skip,
        take: limitNum,
        orderBy: { [sortField]: order },
      }),
      prisma.user.count({ where }),
    ]);

    res.json({
      success: true,
      data: users.map(sanitizeUser),
      meta: { total, page: pageNum, limit: limitNum, totalPages: Math.ceil(total / limitNum) },
    });
  } catch (err) {
    next(err);
  }
}

export async function getUser(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const user = await prisma.user.findUnique({
      where: { id: paramId(req.params.id) },
      include: {
        stores: { select: { id: true, name: true } },
      },
    });
    if (!user) throw new AppError(404, "User not found");
    res.json({ success: true, data: sanitizeUser(user) });
  } catch (err) {
    next(err);
  }
}

export async function createUser(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const data = createUserSchema.parse(req.body);
    const existing = await prisma.user.findUnique({
      where: { email: data.email },
    });
    if (existing) throw new AppError(409, "Email already exists");

    const hashed = await hashPassword(data.password);
    const user = await prisma.user.create({
      data: {
        name: data.name,
        email: data.email,
        password: hashed,
        address: data.address,
        role: data.role,
      },
    });

    res.status(201).json({ success: true, data: sanitizeUser(user) });
  } catch (err) {
    next(err);
  }
}

export async function updateUser(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const data = updateUserSchema.parse(req.body);
    const existing = await prisma.user.findUnique({
      where: { id: paramId(req.params.id) },
    });
    if (!existing) throw new AppError(404, "User not found");

    if (data.email && data.email !== existing.email) {
      const emailTaken = await prisma.user.findUnique({
        where: { email: data.email },
      });
      if (emailTaken) throw new AppError(409, "Email already exists");
    }

    const user = await prisma.user.update({
      where: { id: paramId(req.params.id) },
      data,
    });

    res.json({ success: true, data: sanitizeUser(user) });
  } catch (err) {
    next(err);
  }
}
