import path from "node:path";

const RESUME_FILE_TYPES = {
  ".pdf": {
    mimeType: "application/pdf",
    matches: (buffer) => buffer.subarray(0, 5).toString("ascii") === "%PDF-"
  },
  ".png": {
    mimeType: "image/png",
    matches: (buffer) => buffer.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))
  },
  ".jpg": {
    mimeType: "image/jpeg",
    matches: (buffer) => buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff
  },
  ".jpeg": {
    mimeType: "image/jpeg",
    matches: (buffer) => buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff
  }
};

export function getResumeFileType(filename) {
  const extension = path.extname(filename || "").toLowerCase();
  return RESUME_FILE_TYPES[extension] ? { extension, ...RESUME_FILE_TYPES[extension] } : null;
}

export function isResumeMimeCompatible(mimeType, expectedMimeType) {
  return !mimeType
    || mimeType === "application/octet-stream"
    || mimeType === expectedMimeType
    || (expectedMimeType === "image/jpeg" && mimeType === "image/pjpeg");
}

export function matchesResumeFileSignature(filename, buffer) {
  const fileType = getResumeFileType(filename);
  return Boolean(fileType && fileType.matches(buffer));
}
