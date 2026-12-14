import { Router } from "express";
import { pendingOrganizations, verifyOrganization } from "../controllers/adminController.js";
import { protect, allowRoles } from "../middleware/auth.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const router = Router();
router.get("/organizations/pending", protect, allowRoles("admin"), asyncHandler(pendingOrganizations));
router.patch("/organizations/:id/verify", protect, allowRoles("admin"), asyncHandler(verifyOrganization));
export default router;
