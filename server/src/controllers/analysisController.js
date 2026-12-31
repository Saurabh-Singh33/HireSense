import { asyncHandler } from "../utils/asyncHandler.js";
import { analyzeResumeJob } from "../services/analysisService.js";

export const analyzeMatch = asyncHandler(async (req, res) => {
  const analysis = await analyzeResumeJob({
    userId: req.user._id,
    resumeId: req.body.resumeId,
    jobDescription: req.body.jobDescription
  });
  res.status(200).json({ status: "success", data: { analysis } });
});
