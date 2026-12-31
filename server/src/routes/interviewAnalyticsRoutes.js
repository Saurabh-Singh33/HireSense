import { Router } from "express";
import {
  interviewAnalytics,
  interviewAnalyticsHistory
} from "../controllers/interviewAnalyticsController.js";
import { requireAuth } from "../middleware/authMiddleware.js";
import { requireRole } from "../middleware/roleMiddleware.js";

const interviewAnalyticsRoutes = Router();
interviewAnalyticsRoutes.use(requireAuth, requireRole("candidate"));
interviewAnalyticsRoutes.get("/", interviewAnalytics);
interviewAnalyticsRoutes.get("/history", interviewAnalyticsHistory);

export default interviewAnalyticsRoutes;
