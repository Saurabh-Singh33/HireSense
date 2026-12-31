import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import {
  deleteResume,
  getResume,
  getResumeText,
  listResumes,
  uploadResume
} from "../controllers/resumeController.js";
import { requireAuth } from "../middleware/authMiddleware.js";
import { requireRole } from "../middleware/roleMiddleware.js";
import { uploadResume as uploadResumeMiddleware, validatePdfSignature } from "../middleware/uploadMiddleware.js";

const resumeRoutes = Router();
const uploadLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { status: "error", message: "Too many resume uploads. Please try again later." }
});

resumeRoutes.use(requireAuth, requireRole("candidate"));
resumeRoutes.post("/upload", uploadLimiter, uploadResumeMiddleware, validatePdfSignature, uploadResume);
resumeRoutes.get("/", listResumes);
resumeRoutes.get("/:id", getResume);
resumeRoutes.get("/:id/text", getResumeText);
resumeRoutes.delete("/:id", deleteResume);

export default resumeRoutes;
