import mongoose from "mongoose";
import Resume from "../models/Resume.js";
import { fileStorageService } from "./fileStorageService.js";
import { extractResumeFile } from "./pdfExtractionService.js";
import { getResumeFileType } from "../utils/resumeFile.js";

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
  const fileType = getResumeFileType(file.originalname);
  if (!fileType) throw appError("Only PDF, PNG, JPG, or JPEG resume files are accepted.", 400);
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
      mimeType: fileType.mimeType,
      storageKey: stored.storageKey,
      processingStatus: "processing"
    });

    const extracted = await extractResumeFile(file.buffer, file.originalname, fileType.mimeType);
    if (!extracted?.extractedText || extracted.extractedText.trim().length === 0) {
      throw appError("No readable resume text was found. Try a clearer image or a text-based PDF.", 422);
    }

    resume.extractedText = extracted.extractedText;
    resume.extractedData = extracted.extractedData || {};
    resume.pageCount = extracted.pageCount ?? null;
    resume.processingStatus = "completed";
    resume.processingError = null;
    await resume.save();
  } catch (error) {
    const upstreamStatus = error.response?.status;
    const upstreamMessage = error.response?.data?.detail?.message
      || error.response?.data?.message
      || error.message;
    if (resume) {
      resume.processingStatus = "failed";
      resume.processingError = upstreamMessage || "Resume processing failed.";
      await resume.save();
    } else {
      try {
        await fileStorageService.delete(stored.storageKey);
      } catch (cleanupError) {
        console.error("Could not remove a resume file after upload initialization failed.", cleanupError);
      }
    }

    if (error.statusCode === 422) {
      throw error;
    }
    if ([400, 422, 503].includes(upstreamStatus)) {
      throw appError(upstreamMessage, upstreamStatus);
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
    try {
      await Resume.updateOne(
        { _id: resume._id, userId },
        { $set: { processingError: "The resume record could not be deleted after file removal." } }
      );
    } catch (cleanupError) {
      console.error("Could not record a resume deletion inconsistency.", cleanupError);
    }
    throw appError("The resume record could not be deleted after the file was removed.", 500);
  }

  return { id: resume._id };
}
