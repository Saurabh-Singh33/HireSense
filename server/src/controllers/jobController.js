import { asyncHandler } from "../utils/asyncHandler.js";
import {
  createJob,
  deleteJob,
  getJob,
  getRecruiterJob,
  listRecruiterJobs,
  searchJobs,
  updateJob
} from "../services/jobService.js";

export const listJobs = asyncHandler(async (req, res) => {
  const result = req.user.role === "recruiter"
    ? await listRecruiterJobs({ userId: req.user._id, query: req.query })
    : await searchJobs(req.query);
  res.status(200).json({ status: "success", data: result });
});

export const jobDetails = asyncHandler(async (req, res) => {
  const job = req.user.role === "recruiter"
    ? await getRecruiterJob({ userId: req.user._id, jobId: req.params.jobId })
    : await getJob(req.params.jobId);
  res.status(200).json({ status: "success", data: { job } });
});

export const createRecruiterJob = asyncHandler(async (req, res) => {
  const job = await createJob({ userId: req.user._id, body: req.body });
  res.status(201).json({ status: "success", data: { job } });
});

export const updateRecruiterJob = asyncHandler(async (req, res) => {
  const job = await updateJob({ userId: req.user._id, jobId: req.params.jobId, body: req.body });
  res.status(200).json({ status: "success", data: { job } });
});

export const deleteRecruiterJob = asyncHandler(async (req, res) => {
  const result = await deleteJob({ userId: req.user._id, jobId: req.params.jobId });
  res.status(200).json({ status: "success", data: { job: result }, message: "Job deleted." });
});
