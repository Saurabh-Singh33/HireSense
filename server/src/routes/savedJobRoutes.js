import { Router } from "express";
import { requireAuth } from "../middleware/authMiddleware.js";
import { requireRole } from "../middleware/roleMiddleware.js";
import { removeSavedJob, saveJob, savedJobs } from "../controllers/savedJobController.js";

const savedJobRoutes = Router();
savedJobRoutes.use(requireAuth, requireRole("candidate"));
savedJobRoutes.post("/:jobId", saveJob);
savedJobRoutes.get("/", savedJobs);
savedJobRoutes.delete("/:jobId", removeSavedJob);

export default savedJobRoutes;
