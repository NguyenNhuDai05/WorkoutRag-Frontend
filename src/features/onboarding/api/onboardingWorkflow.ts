import { onboardingApi } from '@/api/onboardingApi';
import type {
  BenchmarkResponse,
  LifestyleRequest,
  UserProfileResponse,
} from '@/api/types';
import { userApi } from '@/api/userApi';

import {
  isDuplicateLifestyleError,
  toBenchmarkRequest,
  type BenchmarkFormState,
  type CompleteAthleteProfile,
} from '../model/onboardingModel';

export const onboardingWorkflow = {
  loadProfile: (): Promise<UserProfileResponse> => userApi.getProfile(),

  saveProfile: (profile: CompleteAthleteProfile) =>
    userApi.updateProfile(profile),

  calculateAssessment: (
    profile: CompleteAthleteProfile,
    benchmark: BenchmarkFormState,
  ): Promise<BenchmarkResponse> =>
    onboardingApi.submitBenchmark(toBenchmarkRequest(profile, benchmark)),

  completeLifestyle: async (lifestyle: LifestyleRequest): Promise<void> => {
    try {
      await onboardingApi.submitLifestyle(lifestyle);
    } catch (error) {
      if (error instanceof Error && isDuplicateLifestyleError(error.message)) {
        return;
      }
      throw error;
    }
  },
};

