import mongoose from "mongoose";
import { asyncHandler } from "../utils/asyncHandler.js";
import Application from "../models/Application.js";
import Job from "../models/Job.js";
import Resume from "../models/Resume.js";
import { availableJobFilter } from "../utils/jobAvailability.js";

export const createApplication = asyncHandler(async (req, res) => {
  const job = await Job.findOne({ _id: req.body.jobId, ...availableJobFilter() });
  if (!job) { const error = new Error("Published job not found."); error.statusCode = 404; throw error; }
  if (req.body.resumeId) {
    const resume = await Resume.findOne({ _id: req.body.resumeId, userId: req.user._id });
    if (!resume) { const error = new Error("Resume not found."); error.statusCode = 404; throw error; }
  }
  try {
    const application = await Application.create({
      userId: req.user._id,
      jobId: job._id,
      resumeId: req.body.resumeId || null,
      status: req.body.status,
      notes: req.body.notes
    });
    res.status(201).json({ status: "success", data: { application } });
  } catch (error) {
    if (error?.code === 11000) {
      const duplicate = new Error("You already have an application record for this job.");
      duplicate.statusCode = 409;
      throw duplicate;
    }
    throw error;
  }
});

export const listApplications = asyncHandler(async (req, res) => {
  const applications = await Application.find({ userId: req.user._id }).populate("jobId").sort({ createdAt: -1 });
  res.status(200).json({ status: "success", data: { applications } });
});

export const updateApplication = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.applicationId)) {
    const error = new Error("Application not found."); error.statusCode = 404; throw error;
  }
  const application = await Application.findOneAndUpdate(
    {
      _id: req.params.applicationId,
      userId: req.user._id,
      status: { $in: ["Saved", "Applied"] }
    },
    { $set: req.body },
    { new: true, runValidators: true }
  );
  if (!application) {
    const exists = await Application.exists({ _id: req.params.applicationId, userId: req.user._id });
    const error = new Error(exists
      ? "Recruiter-managed application status cannot be changed by a candidate."
      : "Application not found.");
    error.statusCode = exists ? 403 : 404;
    throw error;
  }
  res.status(200).json({ status: "success", data: { application } });
});
