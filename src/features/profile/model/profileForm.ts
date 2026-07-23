import type {
  UpdateUserProfileRequest,
  UserProfileResponse,
} from '@/features/user/types';

export type ProfileForm = {
  age: string;
  weightKg: string;
  heightCm: string;
  gender: string;
};

export const EMPTY_PROFILE_FORM: ProfileForm = {
  age: '',
  weightKg: '',
  heightCm: '',
  gender: '',
};

export const profileToForm = (profile: UserProfileResponse): ProfileForm => ({
  age: profile.age?.toString() ?? '',
  weightKg: profile.weightKg?.toString() ?? '',
  heightCm: profile.heightCm?.toString() ?? '',
  gender: profile.gender ?? '',
});

export const formToProfileRequest = (
  form: ProfileForm,
): UpdateUserProfileRequest => ({
  age: form.age ? Number(form.age) : undefined,
  weightKg: form.weightKg ? Number(form.weightKg) : undefined,
  heightCm: form.heightCm ? Number(form.heightCm) : undefined,
  gender: form.gender || undefined,
});

