import apiClient from "./apiClient.js";

export default {
  async list(params = {}) {
    const response = await apiClient.get("/jobs", { params });
    return response.data.data;
  },
  async get(id) {
    const response = await apiClient.get(`/jobs/${id}`);
    return response.data.data.job;
  },
  async create(body) {
    const response = await apiClient.post("/jobs", body);
    return response.data.data.job;
  },
  async update(id, body) {
    const response = await apiClient.put(`/jobs/${id}`, body);
    return response.data.data.job;
  },
  async remove(id) {
    await apiClient.delete(`/jobs/${id}`);
  }
};
