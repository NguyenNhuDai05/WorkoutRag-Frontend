import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:5000/api/onboarding",
  headers: {
    "Content-Type": "application/json",
  },
});

// Interceptor to attach the token to all onboarding requests
API.interceptors.request.use((config) => {
  const token = sessionStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const onboardingApi = {
  submitBenchmark: async (data: any) => {
    const response = await API.post("/benchmark", data);
    return response.data;
  },
  submitLifestyle: async (data: any) => {
    const response = await API.post("/lifestyle", data);
    return response.data;
  }
};
