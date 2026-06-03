import { Router } from "express";
import {
  listStores,
  getStore,
  createStore,
  updateStore,
  listStoresPublic,
  getOwnerDashboard,
} from "../controllers/stores.controller.js";
import { authenticate, authorize } from "../middleware/auth.js";

const router = Router();

router.get("/public", authenticate, listStoresPublic);
router.get(
  "/owner/dashboard",
  authenticate,
  authorize("STORE_OWNER"),
  getOwnerDashboard
);

router.use(authenticate, authorize("ADMIN"));
router.get("/", listStores);
router.get("/:id", getStore);
router.post("/", createStore);
router.patch("/:id", updateStore);

export default router;
