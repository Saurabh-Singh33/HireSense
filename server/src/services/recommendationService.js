import axios from "axios";
import mongoose from "mongoose";
import Job from "../models/Job.js";
import Resume from "../models/Resume.js";
import CandidatePreference from "../models/CandidatePreference.js";

const CACHE = new Map();
const CACHE_TTL_MS = 10 * 60 * 1000;

export function clearRecommendationCache() {
  CACHE.clear();
}

function appError(message, statusCode) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

export async function getRecommendations({ userId, resumeId, refresh }) {
  const resumeFilter = resumeId
    ? { _id: resumeId, userId }
    : { userId, processingStatus: "completed" };
  if (resumeId && !mongoose.isValidObjectId(resumeId)) throw appError("Resume not found.", 404);

  const resume = await Resume.findOne(resumeFilter).sort({ createdAt: -1 });
  if (!resume) throw appError("A completed resume is required for recommendations.", 404);
  if (!resume.extractedText?.trim()) throw appError("The resume has no extracted text.", 409);

  const jobs = await Job.find({
    status: "published",
    $or: [{ applicationDeadline: null }, { applicationDeadline: { $gt: new Date() } }]
  }).sort({ createdAt: -1 }).limit(250);
  if (jobs.length === 0) return { recommendations: [], modelVersion: "none", fromCache: false };

  const preference = await CandidatePreference.findOne({ userId });
  const preferences = preference ? {
    preferredRole: preference.preferredRole,
    preferredLocation: preference.preferredLocation,
    workArrangement: preference.workArrangement,
    employmentType: preference.employmentType,
    experienceLevel: preference.experienceLevel,
    salaryExpectation: preference.salaryExpectation
  } : {};

  const latestJobUpdate = jobs.reduce(
    (latest, job) => Math.max(latest, new Date(job.updatedAt).getTime()),
    0
  );
  const key = `${userId}:${resume._id}:${new Date(resume.updatedAt).getTime()}:${latestJobUpdate}:${JSON.stringify(preferences)}`;
  const cached = CACHE.get(key);
  if (!refresh && cached && Date.now() - cached.createdAt < CACHE_TTL_MS) {
    return { ...cached.value, fromCache: true };
  }

  const baseUrl = (process.env.ML_SERVICE_URL || "http://127.0.0.1:8000").replace(/\/$/, "");
  let response;
  try {
    response = await axios.post(`${baseUrl}/recommend-jobs`, {
      resume_text: resume.extractedText,
      jobs: jobs.map((job) => ({
        id: String(job._id),
        title: job.title,
        description: job.description,
        required_skills: job.requiredSkills,
        preferred_skills: job.preferredSkills,
        location: job.location,
        work_arrangement: job.workArrangement,
        employment_type: job.employmentType
      })),
      preferences
    }, {
      timeout: Number(process.env.ML_SERVICE_TIMEOUT_MS || 60000),
      headers: process.env.ML_INTERNAL_SERVICE_KEY
        ? { "X-Internal-Service-Key": process.env.ML_INTERNAL_SERVICE_KEY }
        : undefined
    });
  } catch (error) {
    throw appError("The job recommendation service is unavailable.", 502);
  }

  const result = response.data;
  if (!Array.isArray(result?.recommendations) || typeof result.modelVersion !== "string") {
    throw appError("The job recommendation service returned an invalid response.", 502);
  }

  const jobMap = new Map(jobs.map((job) => [String(job._id), job]));
  const recommendations = result.recommendations
    .map((item) => ({
      ...item,
      job: jobMap.get(item.jobId) ? {
        id: jobMap.get(item.jobId)._id,
        title: jobMap.get(item.jobId).title,
        companyName: jobMap.get(item.jobId).companyName,
        location: jobMap.get(item.jobId).location,
        workArrangement: jobMap.get(item.jobId).workArrangement,
        employmentType: jobMap.get(item.jobId).employmentType
      } : null
    }))
    .filter((item) => item.job);

  const value = { recommendations, modelVersion: result.modelVersion, fromCache: false };
  CACHE.set(key, { createdAt: Date.now(), value });
  return value;
}
