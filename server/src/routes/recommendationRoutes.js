import { Router } from "express";
import { requireAuth } from "../middleware/authMiddleware.js";
import { requireRole } from "../middleware/roleMiddleware.js";
import { recommendationDetail, recommendations, refreshRecommendations } from "../controllers/recommendationController.js";

const recommendationRoutes = Router();
recommendationRoutes.use(requireAuth, requireRole("candidate"));
recommendationRoutes.get("/", recommendations);
recommendationRoutes.post("/refresh", refreshRecommendations);
recommendationRoutes.get("/:jobId", recommendationDetail);

export default recommendationRoutes;
