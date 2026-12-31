import cors from "cors";
import cookieParser from "cookie-parser";
import express from "express";
import helmet from "helmet";
import morgan from "morgan";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler.js";
import { csrfProtection } from "./middleware/csrfMiddleware.js";
import authRoutes from "./routes/authRoutes.js";
import healthRoutes from "./routes/healthRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import resumeRoutes from "./routes/resumeRoutes.js";
import analysisRoutes from "./routes/analysisRoutes.js";
import matchingRoutes from "./routes/matchingRoutes.js";
import jobRoutes from "./routes/jobRoutes.js";
import preferencesRoutes from "./routes/preferencesRoutes.js";
import savedJobRoutes from "./routes/savedJobRoutes.js";
import applicationRoutes from "./routes/applicationRoutes.js";
import recommendationRoutes from "./routes/recommendationRoutes.js";
import interviewRoutes from "./routes/interviewRoutes.js";
import interviewAnalyticsRoutes from "./routes/interviewAnalyticsRoutes.js";
import learningRoadmapRoutes from "./routes/learningRoadmapRoutes.js";

const app = express();
const clientOrigin = new URL(process.env.CLIENT_URL || "http://localhost:5173").origin;

app.use(helmet());
app.use(cors({
  origin: clientOrigin,
  credentials: true,
  allowedHeaders: ["Content-Type", "X-CSRF-Protection"]
}));
app.use(morgan(process.env.NODE_ENV === "production"
  ? (tokens, req, res) => [
    tokens.method(req, res),
    req.path,
    tokens.status(req, res),
    tokens.res(req, res, "content-length") || "-",
    `${tokens["response-time"](req, res)} ms`
  ].join(" ")
  : "dev"));
app.use(express.json({ limit: "1mb" }));
app.use(cookieParser());
app.use(csrfProtection);

app.use("/api/health", healthRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/resumes", resumeRoutes);
app.use("/api/analysis", analysisRoutes);
app.use("/api/matching", matchingRoutes);
app.use("/api/jobs", jobRoutes);
app.use("/api/preferences", preferencesRoutes);
app.use("/api/saved-jobs", savedJobRoutes);
app.use("/api/applications", applicationRoutes);
app.use("/api/recommendations", recommendationRoutes);
app.use("/api/interviews", interviewRoutes);
app.use("/api/interview-analytics", interviewAnalyticsRoutes);
app.use("/api/learning-roadmap", learningRoadmapRoutes);
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
