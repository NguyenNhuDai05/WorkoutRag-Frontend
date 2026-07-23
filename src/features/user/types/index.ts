import type { UserRole } from '@/features/auth/types';
import type { LifestyleProfileResponse } from '@/features/onboarding/types';

export interface UpdateUserProfileRequest {
  age?: number;
  weightKg?: number;
  heightCm?: number;
  gender?: string;
}

export interface UserProfileResponse {
  id: string;
  username: string;
  email: string;
  role: UserRole;
  age: number | null;
  weightKg: number | null;
  heightCm: number | null;
  gender: string | null;
  athleticLevel: string;
  lifestyleProfile: LifestyleProfileResponse | null;
  computedBiomechanicalNeeds: string[];
  createdAt: string;
}
