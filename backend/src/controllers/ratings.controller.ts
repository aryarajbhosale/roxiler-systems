import type { Request, Response, NextFunction } from "express";
import { prisma } from "../lib/prisma.js";
import { ratingSchema } from "../lib/validators.js";
import { AppError } from "../middleware/errorHandler.js";
import { paramId } from "../utils/params.js";

export async function submitRating(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const { rating } = ratingSchema.parse(req.body);
    const storeId = paramId(req.params.storeId);
    const userId = req.user!.userId;

    const store = await prisma.store.findUnique({ where: { id: storeId } });
    if (!store) throw new AppError(404, "Store not found");

    const existing = await prisma.rating.findUnique({
      where: { userId_storeId: { userId, storeId } },
    });
    if (existing) {
      throw new AppError(409, "You have already rated this store. Use update instead.");
    }

    const created = await prisma.rating.create({
      data: { userId, storeId, rating },
    });

    res.status(201).json({ success: true, data: created });
  } catch (err) {
    next(err);
  }
}

export async function updateRating(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const { rating } = ratingSchema.parse(req.body);
    const storeId = paramId(req.params.storeId);
    const userId = req.user!.userId;

    const existing = await prisma.rating.findUnique({
      where: { userId_storeId: { userId, storeId } },
    });
    if (!existing) {
      throw new AppError(404, "Rating not found. Submit a rating first.");
    }

    const updated = await prisma.rating.update({
      where: { id: existing.id },
      data: { rating },
    });

    res.json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
}

export async function deleteRating(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const storeId = paramId(req.params.storeId);
    const userId = req.user!.userId;

    const existing = await prisma.rating.findUnique({
      where: { userId_storeId: { userId, storeId } },
    });
    if (!existing) throw new AppError(404, "Rating not found");

    await prisma.rating.delete({ where: { id: existing.id } });
    res.json({ success: true, message: "Rating removed" });
  } catch (err) {
    next(err);
  }
}
