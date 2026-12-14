import { Router } from "express";
import { createBloodRequest, listBloodRequests, respondToRequest } from "../controllers/requestController.js";
import { protect, allowRoles } from "../middleware/auth.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const router = Router();
router.get("/", asyncHandler(listBloodRequests));
router.post("/", protect, allowRoles("hospital", "bloodbank"), asyncHandler(createBloodRequest));
router.post("/:id/respond", protect, allowRoles("donor"), asyncHandler(respondToRequest));
export default router;
