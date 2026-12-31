import { asyncHandler } from "../utils/asyncHandler.js";
import {
  getLearningRoadmap,
  updateLearningProgress
} from "../services/learningRoadmapService.js";

export const learningRoadmap = asyncHandler(async (req, res) => {
  const roadmap = await getLearningRoadmap(req.user._id);
  res.status(200).json({ status: "success", data: { roadmap } });
});

export const updateLearningRoadmapProgress = asyncHandler(async (req, res) => {
  const roadmap = await updateLearningProgress({
    userId: req.user._id,
    topicKey: req.params.topicKey,
    status: req.body.status
  });
  res.status(200).json({ status: "success", data: { roadmap } });
});
