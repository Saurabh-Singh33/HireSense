import apiClient from "./apiClient.js";

const resumeService = {
  async upload(file, onUploadProgress) {
    const formData = new FormData();
    formData.append("resume", file);
    const response = await apiClient.post("/resumes/upload", formData, {
      timeout: 70000,
      onUploadProgress,
      headers: { "Content-Type": "multipart/form-data" }
    });
    return response.data.data.resume;
  },
  async list() {
    const response = await apiClient.get("/resumes");
    return response.data.data.resumes;
  },
  async get(id) {
    const response = await apiClient.get(`/resumes/${id}`);
    return response.data.data.resume;
  },
  async getText(id) {
    const response = await apiClient.get(`/resumes/${id}/text`);
    return response.data.data;
  },
  async remove(id) {
    await apiClient.delete(`/resumes/${id}`);
  }
};

export default resumeService;
