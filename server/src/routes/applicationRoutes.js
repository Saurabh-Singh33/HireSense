import { Router } from "express";
import { requireAuth } from "../middleware/authMiddleware.js";
import { requireRole } from "../middleware/roleMiddleware.js";
import { validateRequest } from "../middleware/validateRequest.js";
import { createApplication, listApplications, updateApplication } from "../controllers/applicationController.js";
import { createApplicationSchema, updateApplicationSchema } from "../validators/applicationValidator.js";

const applicationRoutes = Router();
applicationRoutes.use(requireAuth, requireRole("candidate"));
applicationRoutes.post("/", validateRequest(createApplicationSchema), createApplication);
applicationRoutes.get("/", listApplications);
applicationRoutes.patch("/:applicationId", validateRequest(updateApplicationSchema), updateApplication);

export default applicationRoutes;
