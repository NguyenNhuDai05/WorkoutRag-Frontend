import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:5000/api/user",
  headers: {
    "Content-Type": "application/json",
  },
});

// Interceptor to attach the token to all user requests
API.interceptors.request.use((config) => {
  const token = sessionStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const userApi = {
  getProfile: async () => {
    const response = await API.get("/profile");
    return response.data;
  },
  updateProfile: async (data: { age?: number; weightKg?: number; heightCm?: number; gender?: string }) => {
    const response = await API.put("/profile", data);
    return response.data;
  },
  updateLifestyle: async (data: any) => {
    const response = await API.put("/lifestyle", data);
    return response.data;
  }
};
