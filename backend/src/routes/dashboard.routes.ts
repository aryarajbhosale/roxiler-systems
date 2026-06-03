import { Router } from "express";
import { getAdminDashboard } from "../controllers/dashboard.controller.js";
import { authenticate, authorize } from "../middleware/auth.js";

const router = Router();

router.use(authenticate, authorize("ADMIN"));
router.get("/", getAdminDashboard);

export default router;
