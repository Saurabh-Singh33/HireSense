import multer from "multer";
import path from "node:path";

const MAX_RESUME_SIZE = 10 * 1024 * 1024;

export const uploadResume = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_RESUME_SIZE, files: 1 },
  fileFilter: (_req, file, callback) => {
    if (file.mimetype !== "application/pdf" && path.extname(file.originalname).toLowerCase() !== ".pdf") {
      return callback(Object.assign(new Error("Only PDF files are accepted."), { statusCode: 400 }));
    }
    callback(null, true);
  }
}).single("resume");

export function validatePdfSignature(req, _res, next) {
  if (!req.file) {
    const error = new Error("A PDF resume file is required.");
    error.statusCode = 400;
    return next(error);
  }

  if (req.file.size <= 0) {
    const error = new Error("The PDF file is empty.");
    error.statusCode = 400;
    return next(error);
  }

  if (req.file.size > MAX_RESUME_SIZE) {
    const error = new Error("The PDF exceeds the 10 MB size limit.");
    error.statusCode = 413;
    return next(error);
  }

  const header = req.file.buffer.subarray(0, 5).toString("ascii");
  if (!header.startsWith("%PDF-")) {
    const error = new Error("The uploaded file is not a valid PDF.");
    error.statusCode = 400;
    return next(error);
  }

  next();
}
