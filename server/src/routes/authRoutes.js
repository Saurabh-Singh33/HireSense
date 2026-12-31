import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import { currentUser, login, logout, register } from "../controllers/authController.js";
import { requireAuth } from "../middleware/authMiddleware.js";
import { validateRequest } from "../middleware/validateRequest.js";
import { loginSchema, registerSchema } from "../validators/authValidator.js";

const authRoutes = Router();

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    status: "error",
    message: "Too many sign-in attempts. Please try again in 15 minutes."
  }
});
const registrationLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    status: "error",
    message: "Too many account creation attempts. Please try again later."
  }
});

authRoutes.post("/register", registrationLimiter, validateRequest(registerSchema), register);
authRoutes.post("/login", loginLimiter, validateRequest(loginSchema), login);
authRoutes.post("/logout", logout);
authRoutes.get("/me", requireAuth, currentUser);

export default authRoutes;
