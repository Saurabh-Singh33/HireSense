import apiClient from "./apiClient.js";

export default {
  async getPreferences() {
    const response = await apiClient.get("/preferences");
    return response.data.data.preference;
  },
  async updatePreferences(body) {
    const response = await apiClient.put("/preferences", body);
    return response.data.data.preference;
  },
  async saveJob(jobId) {
    await apiClient.post(`/saved-jobs/${jobId}`);
  },
  async savedJobs() {
    const response = await apiClient.get("/saved-jobs");
    return response.data.data.jobs;
  },
  async removeSavedJob(jobId) {
    await apiClient.delete(`/saved-jobs/${jobId}`);
  },
  async applications() {
    const response = await apiClient.get("/applications");
    return response.data.data.applications;
  },
  async createApplication(body) {
    const response = await apiClient.post("/applications", body);
    return response.data.data.application;
  },
  async updateApplication(id, body) {
    const response = await apiClient.patch(`/applications/${id}`, body);
    return response.data.data.application;
  }
};
