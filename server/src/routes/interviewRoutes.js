import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import {
  completeInterview,
  createInterview,
  deleteInterview,
  getInterview,
  interviewFeedback,
  listInterviews,
  nextQuestion,
  patchInterview,
  startInterview,
  submitAnswer
} from "../controllers/interviewController.js";
import { requireAuth } from "../middleware/authMiddleware.js";
import { requireRole } from "../middleware/roleMiddleware.js";
import { validateRequest } from "../middleware/validateRequest.js";
import {
  createInterviewSchema,
  submitAnswerSchema,
  updateInterviewSchema
} from "../validators/interviewValidator.js";

const interviewRoutes = Router();
const interviewCreateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 8,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { status: "error", message: "Too many interview sessions were created. Try again later." }
});
const interviewActionLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 80,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { status: "error", message: "Too many interview actions were submitted. Try again later." }
});

interviewRoutes.use(requireAuth, requireRole("candidate"));
interviewRoutes.post("/", interviewCreateLimiter, validateRequest(createInterviewSchema), createInterview);
interviewRoutes.get("/", listInterviews);
interviewRoutes.get("/:sessionId/feedback", interviewFeedback);
interviewRoutes.delete("/:sessionId", interviewActionLimiter, deleteInterview);
interviewRoutes.post("/:sessionId/start", interviewActionLimiter, startInterview);
interviewRoutes.post("/:sessionId/answer", interviewActionLimiter, validateRequest(submitAnswerSchema), submitAnswer);
interviewRoutes.post("/:sessionId/next-question", interviewActionLimiter, nextQuestion);
interviewRoutes.post("/:sessionId/complete", interviewActionLimiter, completeInterview);
interviewRoutes.patch("/:sessionId", interviewActionLimiter, validateRequest(updateInterviewSchema), patchInterview);
interviewRoutes.get("/:sessionId", getInterview);

export default interviewRoutes;
