import { Router } from "express";
import {
  register,
  login,
  logout,
  changePassword,
  getMe,
} from "../controllers/auth.controller.js";
import { authenticate } from "../middleware/auth.js";

const router = Router();

router.post("/register", register);
router.post("/login", login);
router.post("/logout", authenticate, logout);
router.get("/me", authenticate, getMe);
router.post("/change-password", authenticate, changePassword);

export default router;
