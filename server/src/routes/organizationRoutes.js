import { Router } from "express";
import { myOrganization, listOrganizations, updateInventory } from "../controllers/organizationController.js";
import { protect, allowRoles } from "../middleware/auth.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const router = Router();
router.get("/", asyncHandler(listOrganizations));
router.get("/me", protect, allowRoles("hospital", "bloodbank"), asyncHandler(myOrganization));
router.put("/inventory", protect, allowRoles("hospital", "bloodbank"), asyncHandler(updateInventory));
export default router;
