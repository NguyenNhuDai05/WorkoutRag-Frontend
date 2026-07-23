import { apiClient } from '@/shared/api/httpClient';
import type { BenchmarkRequest, BenchmarkResponse, LifestyleRequest, LifestyleResponse } from '../types';

export const onboardingApi = {
  submitBenchmark: async (data: BenchmarkRequest): Promise<BenchmarkResponse> => {
    const response = await apiClient.post<BenchmarkResponse>('/api/onboarding/benchmark', data);
    return response.data;
  },
  submitLifestyle: async (data: LifestyleRequest): Promise<LifestyleResponse> => {
    const response = await apiClient.post<LifestyleResponse>('/api/onboarding/lifestyle', data);
    return response.data;
  }
};
