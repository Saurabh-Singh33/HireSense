import axios from "axios";
import { z } from "zod";

const questionSchema = z.object({
  id: z.string().min(1).max(40),
  category: z.enum(["technical", "problem_solving", "project", "behavioral", "hr", "scenario"]),
  prompt: z.string().min(10).max(1200),
  referenceConcepts: z.array(z.string()).max(20)
}).strict();

const generatedQuestionsSchema = z.object({
  provider: z.literal("rule_based_fallback"),
  disclaimer: z.string().min(1).max(500),
  questions: z.array(questionSchema).min(3).max(15)
}).strict();

const evaluationSchema = z.object({
  score: z.number().min(0).max(100),
  dimensions: z.object({
    technicalCorrectness: z.number().min(0).max(100),
    relevance: z.number().min(0).max(100),
    clarity: z.number().min(0).max(100),
    completeness: z.number().min(0).max(100),
    practicalReasoning: z.number().min(0).max(100)
  }).strict(),
  strengths: z.array(z.string()).max(8),
  weaknesses: z.array(z.string()).max(8),
  missingConcepts: z.array(z.string()).max(12),
  suggestedImprovements: z.array(z.string()).max(8),
  exampleAnswer: z.string().min(1).max(2000),
  followUpQuestion: z.string().max(600).nullable(),
  evaluationMode: z.literal("rule_based_fallback"),
  disclaimer: z.string().min(1).max(500)
}).strict();

function getServiceConfig() {
  const baseUrl = (process.env.ML_SERVICE_URL || "http://127.0.0.1:8000").replace(/\/$/, "");
  const headers = process.env.ML_INTERNAL_SERVICE_KEY
    ? { "X-Internal-Service-Key": process.env.ML_INTERNAL_SERVICE_KEY }
    : undefined;
  return {
    baseUrl,
    timeout: Number(process.env.ML_SERVICE_TIMEOUT_MS || 60000),
    headers
  };
}

function serviceError(message, statusCode) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

async function postInterviewRequest(path, payload, responseSchema, failureMessage) {
  const config = getServiceConfig();
  let response;
  try {
    response = await axios.post(`${config.baseUrl}/interviews/${path}`, payload, {
      timeout: config.timeout,
      headers: config.headers
    });
  } catch {
    throw serviceError(failureMessage, 502);
  }

  const parsed = responseSchema.safeParse(response.data);
  if (!parsed.success) {
    throw serviceError("The interview practice service returned an invalid response.", 502);
  }
  return parsed.data;
}

export function generateInterviewQuestions(profile) {
  return postInterviewRequest(
    "generate-questions",
    profile,
    generatedQuestionsSchema,
    "The interview question service is unavailable."
  );
}

export function evaluateInterviewAnswer({ question, answer, interviewType }) {
  return postInterviewRequest(
    "evaluate-answer",
    { question, answer, interviewType },
    evaluationSchema,
    "The answer evaluation service is unavailable. Your answer has been saved; retry evaluation."
  );
}
