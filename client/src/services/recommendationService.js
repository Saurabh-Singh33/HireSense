import apiClient from "./apiClient.js";

export default {
  async get(params = {}) {
    const response = await apiClient.get("/recommendations", { params });
    return response.data.data;
  },
  async refresh(resumeId) {
    const response = await apiClient.post("/recommendations/refresh", { resumeId });
    return response.data.data;
  }
};
