import { z } from "zod";

const objectId = z.string().regex(/^[a-f\d]{24}$/i, "A valid resume ID is required.");

export const createInterviewSchema = z.object({
  resumeId: objectId,
  targetRole: z.string().trim().min(2).max(160),
  company: z.string().trim().max(160).default(""),
  experienceLevel: z.enum(["entry", "mid", "senior", "lead"]),
  interviewType: z.enum(["technical", "hr", "behavioral", "project", "mixed"]),
  difficulty: z.enum(["beginner", "intermediate", "advanced"]),
  questionCount: z.number().int().min(3).max(15).default(8),
  jobDescription: z.string().trim().max(12000).default("")
}).strict();

export const submitAnswerSchema = z.object({
  questionIndex: z.number().int().nonnegative(),
  answer: z.string().trim().min(1, "Enter an answer before submitting.").max(10000)
}).strict();

export const updateInterviewSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("save_draft"),
    questionIndex: z.number().int().nonnegative(),
    answer: z.string().max(10000)
  }).strict(),
  z.object({
    action: z.literal("abandon")
  }).strict()
]);
