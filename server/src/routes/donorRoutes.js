import { Router } from "express";
import { getMyDonorProfile, updateAvailability, searchDonors } from "../controllers/donorController.js";
import { protect, allowRoles } from "../middleware/auth.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const router = Router();
router.get("/search", asyncHandler(searchDonors));
router.get("/me", protect, allowRoles("donor"), asyncHandler(getMyDonorProfile));
router.patch("/availability", protect, allowRoles("donor"), asyncHandler(updateAvailability));
export default router;
