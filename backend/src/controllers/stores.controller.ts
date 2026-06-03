import type { Request, Response, NextFunction } from "express";
import { Prisma } from "@prisma/client";
import { prisma } from "../lib/prisma.js";
import { createStoreSchema, updateStoreSchema } from "../lib/validators.js";
import { AppError } from "../middleware/errorHandler.js";
import { paramId } from "../utils/params.js";

async function getStoreRatingStats(storeId: string) {
  const agg = await prisma.rating.aggregate({
    where: { storeId },
    _avg: { rating: true },
    _count: { rating: true },
  });
  return {
    averageRating: agg._avg.rating ? Number(agg._avg.rating.toFixed(2)) : 0,
    ratingCount: agg._count.rating,
  };
}

function formatStore(
  store: {
    id: string;
    name: string;
    email: string;
    address: string;
    ownerId: string;
    createdAt: Date;
    owner?: { id: string; name: string; email: string };
  },
  stats: { averageRating: number; ratingCount: number },
  myRating?: number | null
) {
  return {
    ...store,
    averageRating: stats.averageRating,
    ratingCount: stats.ratingCount,
    myRating: myRating ?? null,
  };
}

export async function listStores(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const {
      search = "",
      sortBy = "name",
      sortOrder = "asc",
      page = "1",
      limit = "20",
    } = req.query;

    const pageNum = Math.max(1, parseInt(String(page), 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(String(limit), 10) || 20));
    const skip = (pageNum - 1) * limitNum;

    const where: Prisma.StoreWhereInput = {};
    if (search) {
      where.OR = [
        { name: { contains: String(search), mode: "insensitive" } },
        { email: { contains: String(search), mode: "insensitive" } },
        { address: { contains: String(search), mode: "insensitive" } },
      ];
    }

    const allowedSort = ["name", "email", "createdAt"] as const;
    const sortField = allowedSort.includes(sortBy as (typeof allowedSort)[number])
      ? (sortBy as (typeof allowedSort)[number])
      : "name";
    const order = sortOrder === "desc" ? "desc" : "asc";

    const [stores, total] = await Promise.all([
      prisma.store.findMany({
        where,
        skip,
        take: limitNum,
        orderBy: { [sortField]: order },
        include: {
          owner: { select: { id: true, name: true, email: true } },
        },
      }),
      prisma.store.count({ where }),
    ]);

    const withStats = await Promise.all(
      stores.map(async (store) => {
        const stats = await getStoreRatingStats(store.id);
        const ownerStats =
          store.ownerId === store.owner.id
            ? await prisma.rating.aggregate({
                where: { store: { ownerId: store.ownerId } },
                _avg: { rating: true },
              })
            : null;
        return {
          ...formatStore(store, stats),
          ownerAverageRating: ownerStats?._avg.rating
            ? Number(ownerStats._avg.rating.toFixed(2))
            : stats.averageRating,
        };
      })
    );

    res.json({
      success: true,
      data: withStats,
      meta: { total, page: pageNum, limit: limitNum, totalPages: Math.ceil(total / limitNum) },
    });
  } catch (err) {
    next(err);
  }
}

export async function getStore(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const store = await prisma.store.findUnique({
      where: { id: paramId(req.params.id) },
      include: {
        owner: { select: { id: true, name: true, email: true } },
      },
    });
    if (!store) throw new AppError(404, "Store not found");

    const stats = await getStoreRatingStats(store.id);
    const ownerAgg = await prisma.rating.aggregate({
      where: { store: { ownerId: store.ownerId } },
      _avg: { rating: true },
    });

    res.json({
      success: true,
      data: {
        ...formatStore(store, stats),
        ownerAverageRating: ownerAgg._avg.rating
          ? Number(ownerAgg._avg.rating.toFixed(2))
          : 0,
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function createStore(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const data = createStoreSchema.parse(req.body);
    const owner = await prisma.user.findUnique({ where: { id: data.ownerId } });
    if (!owner) throw new AppError(404, "Owner not found");
    if (owner.role !== "STORE_OWNER") {
      throw new AppError(400, "Owner must have STORE_OWNER role");
    }

    const store = await prisma.store.create({
      data: {
        name: data.name,
        email: data.email,
        address: data.address,
        ownerId: data.ownerId,
      },
      include: {
        owner: { select: { id: true, name: true, email: true } },
      },
    });

    const stats = await getStoreRatingStats(store.id);
    res.status(201).json({
      success: true,
      data: formatStore(store, stats),
    });
  } catch (err) {
    next(err);
  }
}

export async function updateStore(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const data = updateStoreSchema.parse(req.body);
    const existing = await prisma.store.findUnique({
      where: { id: paramId(req.params.id) },
    });
    if (!existing) throw new AppError(404, "Store not found");

    if (data.ownerId) {
      const owner = await prisma.user.findUnique({
        where: { id: data.ownerId },
      });
      if (!owner) throw new AppError(404, "Owner not found");
      if (owner.role !== "STORE_OWNER") {
        throw new AppError(400, "Owner must have STORE_OWNER role");
      }
    }

    const store = await prisma.store.update({
      where: { id: paramId(req.params.id) },
      data,
      include: {
        owner: { select: { id: true, name: true, email: true } },
      },
    });

    const stats = await getStoreRatingStats(store.id);
    res.json({ success: true, data: formatStore(store, stats) });
  } catch (err) {
    next(err);
  }
}

export async function listStoresPublic(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const { search = "", name = "", address = "" } = req.query;
    const userId = req.user!.userId;

    const where: Prisma.StoreWhereInput = {};
    const searchTerm = String(search || name || address);
    if (searchTerm) {
      where.OR = [
        { name: { contains: searchTerm, mode: "insensitive" } },
        { address: { contains: searchTerm, mode: "insensitive" } },
      ];
    }
    if (name) {
      where.name = { contains: String(name), mode: "insensitive" };
    }
    if (address) {
      where.address = { contains: String(address), mode: "insensitive" };
    }

    const stores = await prisma.store.findMany({
      where,
      orderBy: { name: "asc" },
      include: {
        owner: { select: { id: true, name: true, email: true } },
      },
    });

    const myRatings = await prisma.rating.findMany({
      where: { userId, storeId: { in: stores.map((s) => s.id) } },
    });
    const ratingMap = new Map(myRatings.map((r) => [r.storeId, r.rating]));

    const data = await Promise.all(
      stores.map(async (store) => {
        const stats = await getStoreRatingStats(store.id);
        return formatStore(store, stats, ratingMap.get(store.id));
      })
    );

    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

export async function getOwnerDashboard(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const ownerId = req.user!.userId;
    const store = await prisma.store.findFirst({
      where: { ownerId },
    });
    if (!store) {
      return res.json({
        success: true,
        data: {
          store: null,
          averageRating: 0,
          ratings: [],
        },
      });
    }

    const agg = await prisma.rating.aggregate({
      where: { storeId: store.id },
      _avg: { rating: true },
      _count: { rating: true },
    });

    const ratings = await prisma.rating.findMany({
      where: { storeId: store.id },
      orderBy: { createdAt: "desc" },
      include: {
        user: { select: { id: true, name: true, email: true } },
      },
    });

    res.json({
      success: true,
      data: {
        store: {
          id: store.id,
          name: store.name,
          email: store.email,
          address: store.address,
        },
        averageRating: agg._avg.rating
          ? Number(agg._avg.rating.toFixed(2))
          : 0,
        ratingCount: agg._count.rating,
        ratings: ratings.map((r) => ({
          id: r.id,
          rating: r.rating,
          createdAt: r.createdAt,
          user: r.user,
        })),
      },
    });
  } catch (err) {
    next(err);
  }
}
