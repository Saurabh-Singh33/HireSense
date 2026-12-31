import { randomUUID } from "node:crypto";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { getResumeFileType } from "../utils/resumeFile.js";

const projectRoot = path.resolve(fileURLToPath(new URL("../../", import.meta.url)));
const privateDirectory = process.env.RESUME_STORAGE_DIR
  ? path.resolve(process.env.RESUME_STORAGE_DIR)
  : path.resolve(projectRoot, "private", "resumes");

await mkdir(privateDirectory, { recursive: true });

function safeExtension(filename) {
  const fileType = getResumeFileType(filename);
  if (!fileType) throw new Error("Unsupported resume file type.");
  return fileType.extension;
}

export const fileStorageService = {
  async save({ buffer, originalFilename }) {
    const storedFilename = `${randomUUID()}${safeExtension(originalFilename)}`;
    const storageKey = path.join(privateDirectory, storedFilename);
    await writeFile(storageKey, buffer, { flag: "wx", mode: 0o600 });
    return { storedFilename, storageKey };
  },

  async delete(storageKey) {
    if (!storageKey) return;
    const resolvedKey = path.resolve(storageKey);
    if (!resolvedKey.startsWith(`${path.resolve(privateDirectory)}${path.sep}`)) {
      throw new Error("Refusing to delete a file outside the private resume storage.");
    }
    try {
      await unlink(resolvedKey);
    } catch (error) {
      if (error?.code !== "ENOENT") throw error;
    }
  }
};
