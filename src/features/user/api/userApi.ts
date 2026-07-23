import { apiClient } from '@/shared/api/httpClient';
import type { LifestyleRequest } from '@/features/onboarding/types';
import type { UpdateUserProfileRequest, UserProfileResponse } from '../types';

export const userApi = {
  getProfile: async (): Promise<UserProfileResponse> => {
    const response = await apiClient.get<UserProfileResponse>('/api/user/profile');
    return response.data;
  },
  updateProfile: async (data: UpdateUserProfileRequest): Promise<UserProfileResponse> => {
    const response = await apiClient.put<UserProfileResponse>('/api/user/profile', data);
    return response.data;
  },
  updateLifestyle: async (data: LifestyleRequest): Promise<{ message: string; biomechanicalNeeds: string[] }> => {
    const response = await apiClient.put<{ message: string; biomechanicalNeeds: string[] }>('/api/user/lifestyle', data);
    return response.data;
  }
};
