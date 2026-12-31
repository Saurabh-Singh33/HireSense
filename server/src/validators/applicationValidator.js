import { z } from "zod";

export const createApplicationSchema = z.object({
  jobId: z.string().regex(/^[a-f\d]{24}$/i),
  resumeId: z.string().regex(/^[a-f\d]{24}$/i).optional().nullable(),
  status: z.enum(["Saved", "Applied"]).default("Saved"),
  notes: z.string().trim().max(2000).default("")
}).strict();

export const updateApplicationSchema = z.object({
  status: z.enum(["Saved", "Applied"]),
  notes: z.string().trim().max(2000).optional()
}).strict();
