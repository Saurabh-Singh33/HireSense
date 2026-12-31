import axios from "axios";
import mongoose from "mongoose";
import Analysis from "../models/Analysis.js";
import Resume from "../models/Resume.js";

function appError(message, statusCode) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

export async function analyzeResumeJob({ userId, resumeId, jobDescription }) {
  if (!mongoose.isValidObjectId(resumeId)) throw appError("Resume not found.", 404);
  if (typeof jobDescription !== "string" || jobDescription.trim().length < 20) {
    throw appError("Enter a job description of at least 20 characters.", 400);
  }

  const resume = await Resume.findOne({ _id: resumeId, userId });
  if (!resume) throw appError("Resume not found.", 404);
  if (resume.processingStatus !== "completed" || !resume.extractedText?.trim()) {
    throw appError("The resume has not completed text extraction.", 409);
  }

  const baseUrl = (process.env.ML_SERVICE_URL || "http://127.0.0.1:8000").replace(/\/$/, "");
  let response;
  try {
    response = await axios.post(`${baseUrl}/analyze-match`, {
      resume_text: resume.extractedText,
      job_description: jobDescription.trim()
    }, {
      timeout: Number(process.env.ML_SERVICE_TIMEOUT_MS || 60000),
      headers: process.env.ML_INTERNAL_SERVICE_KEY
        ? { "X-Internal-Service-Key": process.env.ML_INTERNAL_SERVICE_KEY }
        : undefined
    });
  } catch (error) {
    throw appError("The resume analysis service is unavailable.", 502);
  }

  const result = response.data;
  if (!result?.success || !Number.isFinite(result.matchScore ?? result.match_score)) {
    throw appError("The resume analysis service returned an invalid response.", 502);
  }

  const matchScore = result.matchScore ?? result.match_score;
  const analysis = await Analysis.create({
    userId,
    resumeId: resume._id,
    jobDescription: jobDescription.trim(),
    matchScore,
    matchingSkills: result.matching_skills || result.matchingSkills || [],
    missingSkills: result.missing_skills || result.missingSkills || [],
    recommendations: result.recommendations || [],
    modelVersion: result.model_version || result.modelVersion || "unknown",
    explanation: result.explanation || {}
  });

  return {
    id: analysis._id,
    resumeId: analysis.resumeId,
    matchScore: analysis.matchScore,
    matchingSkills: analysis.matchingSkills,
    missingSkills: analysis.missingSkills,
    recommendations: analysis.recommendations,
    modelVersion: analysis.modelVersion,
    explanation: analysis.explanation,
    createdAt: analysis.createdAt
  };
}
