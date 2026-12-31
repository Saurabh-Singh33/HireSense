import assert from "node:assert/strict";
import test from "node:test";
import {
  getResumeFileType,
  isResumeMimeCompatible,
  matchesResumeFileSignature
} from "../src/utils/resumeFile.js";

test("recognizes PDF, PNG, JPG, and JPEG file signatures", () => {
  const validFiles = [
    ["resume.pdf", "application/pdf", Buffer.from("%PDF-1.7")],
    ["resume.png", "image/png", Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])],
    ["resume.jpg", "image/jpeg", Buffer.from([255, 216, 255, 0])],
    ["resume.jpeg", "image/jpeg", Buffer.from([255, 216, 255, 0])]
  ];

  for (const [filename, mimeType, content] of validFiles) {
    const fileType = getResumeFileType(filename);
    assert.equal(fileType.mimeType, mimeType);
    assert.equal(matchesResumeFileSignature(filename, content), true);
    assert.equal(isResumeMimeCompatible(mimeType, fileType.mimeType), true);
  }
});

test("rejects unsupported extensions and mismatched file contents", () => {
  assert.equal(getResumeFileType("resume.docx"), null);
  assert.equal(matchesResumeFileSignature("resume.png", Buffer.from("%PDF-1.7")), false);
  assert.equal(isResumeMimeCompatible("image/png", "image/jpeg"), false);
});
