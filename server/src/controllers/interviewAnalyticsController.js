import { asyncHandler } from "../utils/asyncHandler.js";
import {
  getInterviewAnalytics,
  getInterviewAnalyticsHistory
} from "../services/interviewService.js";

export const interviewAnalytics = asyncHandler(async (req, res) => {
  const analytics = await getInterviewAnalytics(req.user._id);
  res.status(200).json({ status: "success", data: { analytics } });
});

export const interviewAnalyticsHistory = asyncHandler(async (req, res) => {
  const history = await getInterviewAnalyticsHistory(req.user._id);
  res.status(200).json({ status: "success", data: { history } });
});
