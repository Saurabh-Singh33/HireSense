import { z } from "zod";

export const createApplicationSchema = z.object({
  jobId: z.string().regex(/^[a-f\d]{24}$/i),
  resumeId: z.string().regex(/^[a-f\d]{24}$/i).optional().nullable(),
  status: z.enum(["Saved", "Applied", "Interview", "Rejected", "Offered"]).default("Saved"),
  notes: z.string().trim().max(2000).default("")
}).strict();

export const updateApplicationSchema = z.object({
  status: z.enum(["Saved", "Applied", "Interview", "Rejected", "Offered"]),
  notes: z.string().trim().max(2000).optional()
}).strict();
