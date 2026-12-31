import apiClient from "./apiClient.js";

export default {
  async analyze(resumeId, jobDescription) {
    const response = await apiClient.post("/matching/analyze", { resumeId, jobDescription }, { timeout: 70000 });
    return response.data.data.analysis;
  },
  async history() {
    const response = await apiClient.get("/matching/history");
    return response.data.data.analyses;
  },
  async get(id) {
    const response = await apiClient.get(`/matching/${id}`);
    return response.data.data.analysis;
  },
  async remove(id) {
    await apiClient.delete(`/matching/${id}`);
  }
};
