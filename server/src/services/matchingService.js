import axios from "axios";
import mongoose from "mongoose";
import Analysis from "../models/Analysis.js";
import Resume from "../models/Resume.js";

function appError(message, statusCode) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

function publicAnalysis(analysis) {
  return {
    id: analysis._id,
    resumeId: analysis.resumeId,
    overallScore: analysis.overallScore ?? analysis.matchScore,
    matchScore: analysis.matchScore,
    componentScores: analysis.componentScores || {},
    matchedSkills: analysis.matchedSkills?.length ? analysis.matchedSkills : analysis.matchingSkills,
    missingRequiredSkills: analysis.missingRequiredSkills?.length ? analysis.missingRequiredSkills : analysis.missingSkills,
    missingPreferredSkills: analysis.missingPreferredSkills || [],
    relevantProjects: analysis.relevantProjects || [],
    relevantExperience: analysis.relevantExperience || [],
    explanations: analysis.explanations || [],
    recommendations: analysis.recommendations || [],
    modelVersion: analysis.modelVersion,
    scoringVersion: analysis.scoringVersion,
    createdAt: analysis.createdAt
  };
}

export async function analyzeMatching({ userId, resumeId, jobDescription }) {
  if (!mongoose.isValidObjectId(resumeId)) throw appError("Resume not found.", 404);
  const resume = await Resume.findOne({ _id: resumeId, userId });
  if (!resume) throw appError("Resume not found.", 404);
  if (resume.processingStatus !== "completed" || !resume.extractedText?.trim()) {
    throw appError("The resume has not completed text extraction.", 409);
  }

  const baseUrl = (process.env.ML_SERVICE_URL || "http://127.0.0.1:8000").replace(/\/$/, "");
  let response;
  try {
    response = await axios.post(`${baseUrl}/matching/analyze`, {
      resume_text: resume.extractedText,
      job_description: jobDescription
    }, {
      timeout: Number(process.env.ML_SERVICE_TIMEOUT_MS || 60000),
      headers: process.env.ML_INTERNAL_SERVICE_KEY
        ? { "X-Internal-Service-Key": process.env.ML_INTERNAL_SERVICE_KEY }
        : undefined
    });
  } catch (error) {
    throw appError("The advanced matching service is unavailable.", 502);
  }

  const result = response.data;
  if (!result?.success || !Number.isFinite(result.overallScore)) {
    throw appError("The advanced matching service returned an invalid response.", 502);
  }

  const analysis = await Analysis.create({
    userId,
    resumeId: resume._id,
    jobDescription,
    matchScore: result.overallScore,
    overallScore: result.overallScore,
    componentScores: result.componentScores || {},
    matchedSkills: result.matchedSkills || [],
    missingRequiredSkills: result.missingRequiredSkills || [],
    missingPreferredSkills: result.missingPreferredSkills || [],
    matchingSkills: result.matchedSkills || [],
    missingSkills: result.missingRequiredSkills || [],
    relevantProjects: result.relevantProjects || [],
    relevantExperience: result.relevantExperience || [],
    explanations: result.explanations || [],
    recommendations: result.recommendations || [],
    modelVersion: result.modelVersion || "unknown",
    scoringVersion: result.scoringVersion || "unknown",
    explanation: {
      componentAvailability: result.componentAvailability || {},
      partiallyMatchedSkills: result.partiallyMatchedSkills || []
    }
  });
  return publicAnalysis(analysis);
}

export async function getMatchingHistory(userId) {
  const analyses = await Analysis.find({ userId }).sort({ createdAt: -1 }).limit(100);
  return analyses.map(publicAnalysis);
}

export async function getMatchingAnalysis({ userId, analysisId }) {
  if (!mongoose.isValidObjectId(analysisId)) throw appError("Analysis not found.", 404);
  const analysis = await Analysis.findOne({ _id: analysisId, userId });
  if (!analysis) throw appError("Analysis not found.", 404);
  return publicAnalysis(analysis);
}

export async function deleteMatchingAnalysis({ userId, analysisId }) {
  if (!mongoose.isValidObjectId(analysisId)) throw appError("Analysis not found.", 404);
  const analysis = await Analysis.findOneAndDelete({ _id: analysisId, userId });
  if (!analysis) throw appError("Analysis not found.", 404);
  return { id: analysis._id };
}
