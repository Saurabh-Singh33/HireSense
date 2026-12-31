import { z } from "zod";

const optionalUrl = z.string().trim().max(2048).refine(
  (value) => !value || /^https?:\/\//i.test(value),
  "Use a valid http or https URL."
);

export const createJobSchema = z.object({
  title: z.string().trim().min(2).max(160),
  companyName: z.string().trim().min(1).max(160),
  description: z.string().trim().min(20).max(50000),
  requiredSkills: z.array(z.string().trim().min(1).max(80)).max(100).default([]),
  preferredSkills: z.array(z.string().trim().min(1).max(80)).max(100).default([]),
  experienceRequired: z.string().trim().max(200).default(""),
  educationRequired: z.string().trim().max(300).default(""),
  location: z.string().trim().max(200).default(""),
  workArrangement: z.enum(["Remote", "Hybrid", "On-site"]),
  employmentType: z.enum(["Full-time", "Part-time", "Internship", "Contract"]),
  salaryMin: z.coerce.number().nonnegative().optional().nullable(),
  salaryMax: z.coerce.number().nonnegative().optional().nullable(),
  applicationUrl: optionalUrl.default(""),
  applicationDeadline: z.string().datetime().optional().nullable(),
  status: z.enum(["draft", "published", "closed"]).default("published")
}).strict().refine(
  (data) => data.salaryMin == null || data.salaryMax == null || data.salaryMax >= data.salaryMin,
  { path: ["salaryMax"], message: "Maximum salary must not be lower than minimum salary." }
);

export const updateJobSchema = z.object({
  title: z.string().trim().min(2).max(160).optional(),
  companyName: z.string().trim().min(1).max(160).optional(),
  description: z.string().trim().min(20).max(50000).optional(),
  requiredSkills: z.array(z.string().trim().min(1).max(80)).max(100).optional(),
  preferredSkills: z.array(z.string().trim().min(1).max(80)).max(100).optional(),
  experienceRequired: z.string().trim().max(200).optional(),
  educationRequired: z.string().trim().max(300).optional(),
  location: z.string().trim().max(200).optional(),
  workArrangement: z.enum(["Remote", "Hybrid", "On-site"]).optional(),
  employmentType: z.enum(["Full-time", "Part-time", "Internship", "Contract"]).optional(),
  salaryMin: z.coerce.number().nonnegative().optional().nullable(),
  salaryMax: z.coerce.number().nonnegative().optional().nullable(),
  applicationUrl: optionalUrl.optional(),
  applicationDeadline: z.string().datetime().optional().nullable(),
  status: z.enum(["draft", "published", "closed"]).optional()
}).strict().refine(
  (data) => data.salaryMin == null || data.salaryMax == null || data.salaryMax >= data.salaryMin,
  { path: ["salaryMax"], message: "Maximum salary must not be lower than minimum salary." }
);
