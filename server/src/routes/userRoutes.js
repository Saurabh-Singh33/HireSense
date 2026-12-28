import { Router } from "express";
import { candidateDashboard, getProfile, patchProfile, recruiterDashboard } from "../controllers/userController.js";
import { requireAuth } from "../middleware/authMiddleware.js";
import { requireRole } from "../middleware/roleMiddleware.js";
import { validateRequest } from "../middleware/validateRequest.js";
import { updateProfileSchema } from "../validators/authValidator.js";

const userRoutes = Router();

userRoutes.use(requireAuth);
userRoutes.get("/profile", getProfile);
userRoutes.patch("/profile", validateRequest(updateProfileSchema), patchProfile);
userRoutes.get("/candidate/dashboard", requireRole("candidate"), candidateDashboard);
userRoutes.get("/recruiter/dashboard", requireRole("recruiter"), recruiterDashboard);

export default userRoutes;
