import axios from "axios";

export async function extractResumeFile(buffer, originalFilename, mimeType) {
  const form = new FormData();
  form.append("file", new Blob([buffer], { type: mimeType }), originalFilename);

  const baseUrl = (process.env.ML_SERVICE_URL || "http://127.0.0.1:8000").replace(/\/$/, "");
  const response = await axios.post(`${baseUrl}/extract-resume`, form, {
    timeout: Number(process.env.ML_SERVICE_TIMEOUT_MS || 60000),
    maxBodyLength: 10 * 1024 * 1024,
    maxContentLength: 10 * 1024 * 1024,
    headers: process.env.ML_INTERNAL_SERVICE_KEY
      ? { "X-Internal-Service-Key": process.env.ML_INTERNAL_SERVICE_KEY }
      : undefined
  });

  return response.data;
}
