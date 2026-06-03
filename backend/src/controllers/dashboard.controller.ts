import type { Request, Response, NextFunction } from "express";
import { prisma } from "../lib/prisma.js";

export async function getAdminDashboard(
  _req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const [usersCount, storesCount, ratingsCount] = await Promise.all([
      prisma.user.count(),
      prisma.store.count(),
      prisma.rating.count(),
    ]);

    res.json({
      success: true,
      data: { usersCount, storesCount, ratingsCount },
    });
  } catch (err) {
    next(err);
  }
}
