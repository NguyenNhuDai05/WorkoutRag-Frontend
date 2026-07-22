import axios from 'axios';

export interface AdminAccessResponse {
  message: string;
  userId: string;
  username: string;
  role: 'Admin';
}

const API = axios.create({
  baseURL: 'http://localhost:5000/api/admin',
  headers: { 'Content-Type': 'application/json' },
});

API.interceptors.request.use((config) => {
  const token = sessionStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export const adminApi = {
  checkAccess: async (): Promise<AdminAccessResponse> => {
    const response = await API.get<AdminAccessResponse>('/access');
    return response.data;
  },
};
