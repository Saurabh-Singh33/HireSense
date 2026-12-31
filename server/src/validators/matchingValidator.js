import { z } from "zod";

export const matchingAnalyzeSchema = z.object({
  resumeId: z.string().regex(/^[a-f\d]{24}$/i, "A valid resume ID is required."),
  jobDescription: z.string().trim().min(20, "Enter at least 20 characters of job description.").max(50000)
}).strict();
