import { asyncHandler } from "../utils/asyncHandler.js";
import {
  analyzeMatching,
  deleteMatchingAnalysis,
  getMatchingAnalysis,
  getMatchingHistory
} from "../services/matchingService.js";

export const analyzeMatch = asyncHandler(async (req, res) => {
  const analysis = await analyzeMatching({
    userId: req.user._id,
    resumeId: req.body.resumeId,
    jobDescription: req.body.jobDescription
  });
  res.status(200).json({ status: "success", data: { analysis } });
});

export const matchingHistory = asyncHandler(async (req, res) => {
  const analyses = await getMatchingHistory(req.user._id);
  res.status(200).json({ status: "success", data: { analyses } });
});

export const matchingDetails = asyncHandler(async (req, res) => {
  const analysis = await getMatchingAnalysis({ userId: req.user._id, analysisId: req.params.analysisId });
  res.status(200).json({ status: "success", data: { analysis } });
});

export const matchingDelete = asyncHandler(async (req, res) => {
  const result = await deleteMatchingAnalysis({ userId: req.user._id, analysisId: req.params.analysisId });
  res.status(200).json({ status: "success", data: { analysis: result }, message: "Analysis deleted." });
});
