import axios, { type AxiosError } from 'axios';

import { env } from '@/shared/config/env';
import { authStorage } from '@/shared/lib/authStorage';

import { ApiError, extractApiErrorMessage } from './apiError';

export const apiClient = axios.create({
  baseURL: env.apiBaseUrl,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use((config) => {
  const token = authStorage.getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    const status = error.response?.status;

    if (status === 401) {
      authStorage.clear();
      window.dispatchEvent(new Event('workoutrag:unauthorized'));
    }

    return Promise.reject(
      new ApiError(extractApiErrorMessage(error), status, error.response?.data),
    );
  },
);

