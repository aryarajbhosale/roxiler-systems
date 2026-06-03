import { Router } from "express";
import {
  submitRating,
  updateRating,
  deleteRating,
} from "../controllers/ratings.controller.js";
import { authenticate, authorize } from "../middleware/auth.js";

const router = Router();

router.use(authenticate, authorize("USER"));

router.post("/:storeId", submitRating);
router.patch("/:storeId", updateRating);
router.delete("/:storeId", deleteRating);

export default router;
