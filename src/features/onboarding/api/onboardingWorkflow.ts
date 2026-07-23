import { onboardingApi } from '@/features/onboarding/api/onboardingApi';
import type {
  BenchmarkResponse,
  LifestyleRequest,
} from '@/features/onboarding/types';
import type { UserProfileResponse } from '@/features/user/types';
import { userApi } from '@/features/user/api/userApi';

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

