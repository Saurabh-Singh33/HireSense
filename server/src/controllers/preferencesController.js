import { asyncHandler } from "../utils/asyncHandler.js";
import CandidatePreference from "../models/CandidatePreference.js";
import { clearRecommendationCache } from "../services/recommendationService.js";

export const getPreferences = asyncHandler(async (req, res) => {
  const preference = await CandidatePreference.findOne({ userId: req.user._id });
  res.status(200).json({ status: "success", data: { preference: preference || null } });
});

export const putPreferences = asyncHandler(async (req, res) => {
  const preference = await CandidatePreference.findOneAndUpdate(
    { userId: req.user._id },
    { $set: req.body },
    { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
  );
  clearRecommendationCache();
  res.status(200).json({ status: "success", data: { preference } });
});
