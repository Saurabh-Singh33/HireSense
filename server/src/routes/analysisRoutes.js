import { Router } from "express";
import { analyzeMatch } from "../controllers/analysisController.js";
import { requireAuth } from "../middleware/authMiddleware.js";
import { requireRole } from "../middleware/roleMiddleware.js";

const analysisRoutes = Router();
analysisRoutes.use(requireAuth, requireRole("candidate"));
analysisRoutes.post("/match", analyzeMatch);

export default analysisRoutes;
