import { apiClient } from '@/shared/api/httpClient';
import type { LoginRequest, LoginResponse, RegisterRequest, RegisterResponse } from '../types';

export const authApi = {
  /**
   * Hits [HttpPost("register")]
   */
  register: async (data: RegisterRequest): Promise<RegisterResponse> => {
    const response = await apiClient.post<RegisterResponse>('/api/auth/register', data);
    return response.data;
  },

  /**
   * Hits [HttpPost("login")]
   */
  login: async (data: LoginRequest): Promise<LoginResponse> => {
    const response = await apiClient.post<LoginResponse>('/api/auth/login', data);
    return response.data;
  },
};
