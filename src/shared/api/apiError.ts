import type { AxiosError } from 'axios';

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

export const extractApiErrorMessage = (error: AxiosError): string => {
  if (!error.response) {
    return 'Không thể kết nối đến máy chủ. Vui lòng kiểm tra backend và thử lại.';
  }

  const data = error.response.data;
  if (typeof data === 'string' && data.trim()) return data;

  if (data && typeof data === 'object') {
    const payload = data as ErrorPayload;
    if (payload.message) return payload.message;
    if (payload.title) return payload.title;
  }

  if (error.response.status === 401) {
    return 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.';
  }

  if (error.response.status === 403) {
    return 'Bạn không có quyền thực hiện thao tác này.';
  }

  return 'Yêu cầu không thành công. Vui lòng thử lại.';
};

export const getApiErrorMessage = (error: unknown, fallback: string): string =>
  error instanceof Error && error.message ? error.message : fallback;

