import multer from "multer";
import {
  getResumeFileType,
  isResumeMimeCompatible,
  matchesResumeFileSignature
} from "../utils/resumeFile.js";

export const MAX_RESUME_SIZE = 10 * 1024 * 1024;
const SUPPORTED_TYPES = "PDF, PNG, JPG, or JPEG";

export const uploadResume = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_RESUME_SIZE, files: 1 },
  fileFilter: (_req, file, callback) => {
    const fileType = getResumeFileType(file.originalname);
    if (!fileType || !isResumeMimeCompatible(file.mimetype, fileType.mimeType)) {
      return callback(Object.assign(new Error(`Only ${SUPPORTED_TYPES} resume files are accepted.`), { statusCode: 400 }));
    }
    callback(null, true);
  }
}).single("resume");

export function validateResumeFile(req, _res, next) {
  if (!req.file) {
    const error = new Error(`A ${SUPPORTED_TYPES} resume file is required.`);
    error.statusCode = 400;
    return next(error);
  }

  if (req.file.size <= 0) {
    const error = new Error("The selected resume file is empty.");
    error.statusCode = 400;
    return next(error);
  }

  if (req.file.size > MAX_RESUME_SIZE) {
    const error = new Error("The resume exceeds the 10 MB size limit.");
    error.statusCode = 413;
    return next(error);
  }

  if (!matchesResumeFileSignature(req.file.originalname, req.file.buffer)) {
    const error = new Error("The file content does not match its PDF, PNG, or JPG extension.");
    error.statusCode = 400;
    return next(error);
  }

  next();
}
