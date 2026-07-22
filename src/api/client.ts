import axios, { AxiosError } from 'axios';

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL;

if (!apiBaseUrl) {
  throw new Error('Missing VITE_API_BASE_URL environment variable.');
}

type ErrorPayload = {
  message?: string;
  title?: string;
};

export class ApiError extends Error {
  readonly status?: number;
  readonly data?: unknown;

  constructor(message: string, status?: number, data?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.data = data;
  }
}

const extractErrorMessage = (error: AxiosError): string => {
  if (!error.response) {
    return 'Không thể kết nối đến máy chủ. Vui lòng kiểm tra backend và thử lại.';
  }

  const data = error.response.data;
  if (typeof data === 'string' && data.trim()) {
    return data;
  }

  if (data && typeof data === 'object') {
    const payload = data as ErrorPayload;
    if (payload.message) return payload.message;
    if (payload.title) return payload.title;
  }

  if (error.response.status === 401) return 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.';
  if (error.response.status === 403) return 'Bạn không có quyền thực hiện thao tác này.';

  return 'Yêu cầu không thành công. Vui lòng thử lại.';
};

export const apiClient = axios.create({
  baseURL: apiBaseUrl,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use((config) => {
  const token = sessionStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    const status = error.response?.status;

    if (status === 401) {
      sessionStorage.removeItem('token');
      sessionStorage.removeItem('hasCompletedOnboarding');
      window.dispatchEvent(new Event('workoutrag:unauthorized'));
    }

    return Promise.reject(new ApiError(extractErrorMessage(error), status, error.response?.data));
  },
);

export const getApiErrorMessage = (error: unknown, fallback: string): string => {
  return error instanceof Error && error.message ? error.message : fallback;
};
