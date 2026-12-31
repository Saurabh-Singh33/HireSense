import mongoose from "mongoose";
import Resume from "../models/Resume.js";
import { fileStorageService } from "./fileStorageService.js";
import { extractResumePdf } from "./pdfExtractionService.js";

export function publicResume(resume) {
  return {
    id: resume._id,
    originalFilename: resume.originalFilename,
    fileSize: resume.fileSize,
    mimeType: resume.mimeType,
    extractedText: resume.extractedText,
    extractedData: resume.extractedData,
    processingStatus: resume.processingStatus,
    processingError: resume.processingError,
    pageCount: resume.pageCount,
    uploadedAt: resume.createdAt,
    updatedAt: resume.updatedAt
  };
}

function appError(message, statusCode) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

export async function uploadResumeForUser({ userId, file }) {
  const stored = await fileStorageService.save({
    buffer: file.buffer,
    originalFilename: file.originalname
  });

  let resume;
  try {
    resume = await Resume.create({
      userId,
      originalFilename: file.originalname,
      storedFilename: stored.storedFilename,
      fileSize: file.size,
      mimeType: "application/pdf",
      storageKey: stored.storageKey,
      processingStatus: "processing"
    });

    const extracted = await extractResumePdf(file.buffer, file.originalname);
    if (!extracted?.extractedText || extracted.extractedText.trim().length === 0) {
      throw appError("No readable text was found. Scanned or image-only PDFs are not supported in this phase.", 422);
    }

    resume.extractedText = extracted.extractedText;
    resume.extractedData = extracted.extractedData || {};
    resume.pageCount = extracted.pageCount ?? null;
    resume.processingStatus = "completed";
    resume.processingError = null;
    await resume.save();
  } catch (error) {
    if (resume) {
      resume.processingStatus = "failed";
      resume.processingError = error.response?.data?.detail?.message
        || error.response?.data?.message
        || error.message
        || "Resume processing failed.";
      await resume.save();
    } else {
      await fileStorageService.delete(stored.storageKey).catch(() => {});
    }

    if (error.statusCode === 422) {
      throw error;
    }
    throw appError("The resume was saved, but text extraction failed. You can retry by uploading it again.", 502);
  }

  return publicResume(resume);
}

export async function listResumesForUser(userId) {
  const resumes = await Resume.find({ userId }).sort({ createdAt: -1 });
  return resumes.map(publicResume);
}

export async function getResumeForUser({ resumeId, userId }) {
  if (!mongoose.isValidObjectId(resumeId)) throw appError("Resume not found.", 404);
  const resume = await Resume.findOne({ _id: resumeId, userId });
  if (!resume) throw appError("Resume not found.", 404);
  return publicResume(resume);
}

export async function getResumeTextForUser({ resumeId, userId }) {
  if (!mongoose.isValidObjectId(resumeId)) throw appError("Resume not found.", 404);
  const resume = await Resume.findOne({ _id: resumeId, userId });
  if (!resume) throw appError("Resume not found.", 404);
  return {
    id: resume._id,
    processingStatus: resume.processingStatus,
    processingError: resume.processingError,
    extractedText: resume.extractedText
  };
}

export async function deleteResumeForUser({ resumeId, userId }) {
  if (!mongoose.isValidObjectId(resumeId)) throw appError("Resume not found.", 404);
  const resume = await Resume.findOne({ _id: resumeId, userId });
  if (!resume) throw appError("Resume not found.", 404);

  try {
    await fileStorageService.delete(resume.storageKey);
  } catch (error) {
    throw appError("The resume file could not be deleted; the resume record was kept.", 500);
  }

  try {
    await Resume.deleteOne({ _id: resume._id, userId });
  } catch (error) {
    await Resume.updateOne(
      { _id: resume._id, userId },
      { $set: { processingError: "The resume record could not be deleted after file removal." } }
    ).catch(() => {});
    throw appError("The resume record could not be deleted after the file was removed.", 500);
  }

  return { id: resume._id };
}
