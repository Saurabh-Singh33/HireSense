import { asyncHandler } from "../utils/asyncHandler.js";
import {
  deleteResumeForUser,
  getResumeForUser,
  getResumeTextForUser,
  listResumesForUser,
  uploadResumeForUser
} from "../services/resumeService.js";

export const uploadResume = asyncHandler(async (req, res) => {
  const resume = await uploadResumeForUser({ userId: req.user._id, file: req.file });
  res.status(201).json({ status: "success", data: { resume } });
});

export const listResumes = asyncHandler(async (req, res) => {
  const resumes = await listResumesForUser(req.user._id);
  res.status(200).json({ status: "success", data: { resumes } });
});

export const getResume = asyncHandler(async (req, res) => {
  const resume = await getResumeForUser({ resumeId: req.params.id, userId: req.user._id });
  res.status(200).json({ status: "success", data: { resume } });
});

export const getResumeText = asyncHandler(async (req, res) => {
  const text = await getResumeTextForUser({ resumeId: req.params.id, userId: req.user._id });
  res.status(200).json({ status: "success", data: text });
});

export const deleteResume = asyncHandler(async (req, res) => {
  const result = await deleteResumeForUser({ resumeId: req.params.id, userId: req.user._id });
  res.status(200).json({ status: "success", data: { resume: result }, message: "Resume deleted." });
});
