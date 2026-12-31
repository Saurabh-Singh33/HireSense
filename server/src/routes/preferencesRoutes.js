import { Router } from "express";
import { requireAuth } from "../middleware/authMiddleware.js";
import { requireRole } from "../middleware/roleMiddleware.js";
import { validateRequest } from "../middleware/validateRequest.js";
import { getPreferences, putPreferences } from "../controllers/preferencesController.js";
import { preferenceSchema } from "../validators/preferenceValidator.js";

const preferencesRoutes = Router();
preferencesRoutes.use(requireAuth, requireRole("candidate"));
preferencesRoutes.get("/", getPreferences);
preferencesRoutes.put("/", validateRequest(preferenceSchema), putPreferences);

export default preferencesRoutes;
