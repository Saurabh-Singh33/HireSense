import apiClient from "./apiClient.js";

function userFromResponse(response) {
  return response.data.data.user;
}

const authService = {
  async login(credentials) {
    return userFromResponse(await apiClient.post("/auth/login", credentials));
  },
  async register(details) {
    return userFromResponse(await apiClient.post("/auth/register", details));
  },
  async logout() {
    await apiClient.post("/auth/logout");
  },
  async getCurrentUser() {
    return userFromResponse(await apiClient.get("/auth/me"));
  },
  async getProfile() {
    return userFromResponse(await apiClient.get("/users/profile"));
  },
  async updateProfile(details) {
    return userFromResponse(await apiClient.patch("/users/profile", details));
  }
};

export default authService;
