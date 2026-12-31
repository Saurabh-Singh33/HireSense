import { Router } from "express";
import {
  analyzeMatch,
  matchingDelete,
  matchingDetails,
  matchingHistory
} from "../controllers/matchingController.js";
import { requireAuth } from "../middleware/authMiddleware.js";
import { requireRole } from "../middleware/roleMiddleware.js";
import { validateRequest } from "../middleware/validateRequest.js";
import { matchingAnalyzeSchema } from "../validators/matchingValidator.js";

const matchingRoutes = Router();
matchingRoutes.use(requireAuth, requireRole("candidate"));
matchingRoutes.post("/analyze", validateRequest(matchingAnalyzeSchema), analyzeMatch);
matchingRoutes.get("/history", matchingHistory);
matchingRoutes.get("/:analysisId", matchingDetails);
matchingRoutes.delete("/:analysisId", matchingDelete);

export default matchingRoutes;
