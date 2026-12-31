import mongoose from "mongoose";
import Job from "../models/Job.js";
import { clearRecommendationCache } from "./recommendationService.js";
import { availableJobFilter } from "../utils/jobAvailability.js";
import { escapeRegex } from "../utils/escapeRegex.js";

function appError(message, statusCode) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

function publicJob(job) {
  return {
    id: job._id,
    title: job.title,
    companyName: job.companyName,
    description: job.description,
    requiredSkills: job.requiredSkills,
    preferredSkills: job.preferredSkills,
    experienceRequired: job.experienceRequired,
    educationRequired: job.educationRequired,
    location: job.location,
    workArrangement: job.workArrangement,
    employmentType: job.employmentType,
    salaryMin: job.salaryMin,
    salaryMax: job.salaryMax,
    applicationUrl: job.applicationUrl,
    applicationDeadline: job.applicationDeadline,
    status: job.status,
    sourceType: job.sourceType,
    sourceName: job.sourceName,
    originalUrl: job.originalUrl,
    createdAt: job.createdAt,
    updatedAt: job.updatedAt
  };
}

export async function searchJobs(query) {
  const page = Math.min(100, Math.max(1, Number(query.page) || 1));
  const limit = Math.min(50, Math.max(1, Number(query.limit) || 12));
  const filter = availableJobFilter();
  if (query.search) filter.$text = { $search: String(query.search).slice(0, 200) };
  if (query.location) filter.location = new RegExp(escapeRegex(query.location, 200), "i");
  if (query.workArrangement) filter.workArrangement = query.workArrangement;
  if (query.employmentType) filter.employmentType = query.employmentType;
  if (query.skill) filter.requiredSkills = new RegExp(escapeRegex(query.skill, 80), "i");

  const [jobs, total] = await Promise.all([
    Job.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
    Job.countDocuments(filter)
  ]);
  return { jobs: jobs.map(publicJob), pagination: { page, limit, total, pages: Math.ceil(total / limit) } };
}

export async function listRecruiterJobs({ userId, query }) {
  const page = Math.min(100, Math.max(1, Number(query.page) || 1));
  const limit = Math.min(50, Math.max(1, Number(query.limit) || 12));
  const filter = { createdBy: userId };
  const [jobs, total] = await Promise.all([
    Job.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
    Job.countDocuments(filter)
  ]);
  return { jobs: jobs.map(publicJob), pagination: { page, limit, total, pages: Math.ceil(total / limit) } };
}

export async function getJob(jobId) {
  if (!mongoose.isValidObjectId(jobId)) throw appError("Job not found.", 404);
  const job = await Job.findOne({ _id: jobId, ...availableJobFilter() });
  if (!job) throw appError("Job not found.", 404);
  clearRecommendationCache();
  return publicJob(job);
}

export async function getRecruiterJob({ userId, jobId }) {
  if (!mongoose.isValidObjectId(jobId)) throw appError("Job not found.", 404);
  const job = await Job.findOne({ _id: jobId, createdBy: userId });
  if (!job) throw appError("Job not found.", 404);
  return publicJob(job);
}

export async function createJob({ userId, body }) {
  const job = await Job.create({
    ...body,
    applicationDeadline: body.applicationDeadline ? new Date(body.applicationDeadline) : null,
    sourceType: "recruiter",
    sourceName: "Recruiter",
    createdBy: userId
  });
  clearRecommendationCache();
  return publicJob(job);
}

export async function updateJob({ userId, jobId, body }) {
  if (!mongoose.isValidObjectId(jobId)) throw appError("Job not found.", 404);
  const updates = { ...body };
  if (body.applicationDeadline) updates.applicationDeadline = new Date(body.applicationDeadline);
  if (body.applicationDeadline === null) updates.applicationDeadline = null;
  const job = await Job.findOneAndUpdate(
    { _id: jobId, createdBy: userId },
    { $set: updates },
    { new: true, runValidators: true }
  );
  if (!job) throw appError("Job not found.", 404);
  return publicJob(job);
}

export async function deleteJob({ userId, jobId }) {
  if (!mongoose.isValidObjectId(jobId)) throw appError("Job not found.", 404);
  const job = await Job.findOneAndDelete({ _id: jobId, createdBy: userId });
  if (!job) throw appError("Job not found.", 404);
  clearRecommendationCache();
  return { id: job._id };
}
