import { Router } from "express";
import { requireAuth } from "../middleware/authMiddleware.js";
import { requireRole } from "../middleware/roleMiddleware.js";
import { validateRequest } from "../middleware/validateRequest.js";
import { createJobSchema, updateJobSchema } from "../validators/jobValidator.js";
import { createRecruiterJob, deleteRecruiterJob, jobDetails, listJobs, updateRecruiterJob } from "../controllers/jobController.js";

const jobRoutes = Router();
jobRoutes.get("/", requireAuth, listJobs);
jobRoutes.get("/:jobId", requireAuth, jobDetails);
jobRoutes.post("/", requireAuth, requireRole("recruiter"), validateRequest(createJobSchema), createRecruiterJob);
jobRoutes.put("/:jobId", requireAuth, requireRole("recruiter"), validateRequest(updateJobSchema), updateRecruiterJob);
jobRoutes.delete("/:jobId", requireAuth, requireRole("recruiter"), deleteRecruiterJob);

export default jobRoutes;
