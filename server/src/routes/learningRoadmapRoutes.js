import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import {
  learningRoadmap,
  updateLearningRoadmapProgress
} from "../controllers/learningRoadmapController.js";
import { requireAuth } from "../middleware/authMiddleware.js";
import { requireRole } from "../middleware/roleMiddleware.js";
import { validateRequest } from "../middleware/validateRequest.js";
import { updateLearningProgressSchema } from "../validators/learningRoadmapValidator.js";

const learningRoadmapRoutes = Router();
const learningProgressLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 60,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { status: "error", message: "Too many learning progress updates. Try again later." }
});

learningRoadmapRoutes.use(requireAuth, requireRole("candidate"));
learningRoadmapRoutes.get("/", learningRoadmap);
learningRoadmapRoutes.patch("/:topicKey", learningProgressLimiter, validateRequest(updateLearningProgressSchema), updateLearningRoadmapProgress);

export default learningRoadmapRoutes;
