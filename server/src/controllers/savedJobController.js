import mongoose from "mongoose";
import { asyncHandler } from "../utils/asyncHandler.js";
import SavedJob from "../models/SavedJob.js";
import Job from "../models/Job.js";
import { availableJobFilter } from "../utils/jobAvailability.js";

export const saveJob = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.jobId)) {
    const error = new Error("Job not found."); error.statusCode = 404; throw error;
  }
  const job = await Job.findOne({ _id: req.params.jobId, ...availableJobFilter() });
  if (!job) { const error = new Error("Job not found."); error.statusCode = 404; throw error; }
  try {
    await SavedJob.create({ userId: req.user._id, jobId: job._id });
  } catch (error) {
    if (error?.code !== 11000) throw error;
  }
  res.status(200).json({ status: "success", data: { savedJob: { jobId: job._id } } });
});

export const savedJobs = asyncHandler(async (req, res) => {
  const saved = await SavedJob.find({ userId: req.user._id }).populate("jobId").sort({ createdAt: -1 });
  res.status(200).json({ status: "success", data: { jobs: saved.map((item) => item.jobId).filter(Boolean) } });
});

export const removeSavedJob = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.jobId)) {
    const error = new Error("Job not found."); error.statusCode = 404; throw error;
  }
  await SavedJob.deleteOne({ userId: req.user._id, jobId: req.params.jobId });
  res.status(200).json({ status: "success", data: { jobId: req.params.jobId }, message: "Saved job removed." });
});
