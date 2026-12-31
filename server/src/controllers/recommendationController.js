import { asyncHandler } from "../utils/asyncHandler.js";
import { getRecommendations } from "../services/recommendationService.js";

export const recommendations = asyncHandler(async (req, res) => {
  const result = await getRecommendations({
    userId: req.user._id,
    resumeId: req.query.resumeId,
    refresh: req.query.refresh === "true"
  });
  res.status(200).json({ status: "success", data: result });
});

export const refreshRecommendations = asyncHandler(async (req, res) => {
  const result = await getRecommendations({
    userId: req.user._id,
    resumeId: req.body.resumeId,
    refresh: true
  });
  res.status(200).json({ status: "success", data: result });
});

export const recommendationDetail = asyncHandler(async (req, res) => {
  const result = await getRecommendations({
    userId: req.user._id,
    resumeId: req.query.resumeId,
    refresh: false
  });
  const recommendation = result.recommendations.find((item) => item.jobId === req.params.jobId);
  if (!recommendation) {
    const error = new Error("Recommendation not found.");
    error.statusCode = 404;
    throw error;
  }
  res.status(200).json({
    status: "success",
    data: { recommendation, modelVersion: result.modelVersion }
  });
});
