import { z } from "zod";

export const updateLearningProgressSchema = z.object({
  status: z.enum(["not_started", "in_progress", "completed"])
}).strict();
