import jwt from "jsonwebtoken";
import type { Role } from "@prisma/client";
import type { JwtPayload } from "../middleware/auth.js";

export function signToken(userId: string, email: string, role: Role): string {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error("JWT_SECRET not configured");

  const expiresIn = process.env.JWT_EXPIRES_IN || "7d";
  return jwt.sign({ userId, email, role } satisfies JwtPayload, secret, {
    expiresIn: expiresIn as jwt.SignOptions["expiresIn"],
  });
}

export function sanitizeUser<T extends { password?: string }>(
  user: T
): Omit<T, "password"> {
  const { password: _, ...rest } = user;
  return rest;
}
