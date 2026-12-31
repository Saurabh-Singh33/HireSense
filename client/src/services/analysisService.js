import apiClient from "./apiClient.js";

export default {
  async analyze(resumeId, jobDescription) {
    const response = await apiClient.post("/analysis/match", {
      resumeId,
      jobDescription
    }, { timeout: 70000 });
    return response.data.data.analysis;
  }
};
