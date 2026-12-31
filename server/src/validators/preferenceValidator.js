import { z } from "zod";

export const preferenceSchema = z.object({
  preferredRole: z.string().trim().max(160).default(""),
  preferredLocation: z.string().trim().max(200).default(""),
  workArrangement: z.enum(["", "Remote", "Hybrid", "On-site"]).default(""),
  employmentType: z.enum(["", "Full-time", "Part-time", "Internship", "Contract"]).default(""),
  experienceLevel: z.enum(["", "entry", "mid", "senior", "lead"]).default(""),
  salaryExpectation: z.coerce.number().nonnegative().nullable().optional()
}).strict();
