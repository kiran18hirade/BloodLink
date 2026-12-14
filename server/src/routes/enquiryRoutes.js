import { Router } from "express";
import { createEnquiry, myEnquiries } from "../controllers/enquiryController.js";
import { protect, allowRoles } from "../middleware/auth.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const router = Router();
router.post("/", protect, allowRoles("individual"), asyncHandler(createEnquiry));
router.get("/mine", protect, allowRoles("individual"), asyncHandler(myEnquiries));
export default router;
