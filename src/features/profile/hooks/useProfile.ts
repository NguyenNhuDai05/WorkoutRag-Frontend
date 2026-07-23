import { useCallback, useEffect, useState } from 'react';

import { userApi } from '@/features/user/api/userApi';
import type { UserProfileResponse } from '@/features/user/types';
import { getApiErrorMessage } from '@/shared/api/apiError';

import {
  EMPTY_PROFILE_FORM,
  formToProfileRequest,
  profileToForm,
  type ProfileForm,
} from '../model/profileForm';

export function useProfile() {
  const [profile, setProfile] = useState<UserProfileResponse | null>(null);
  const [form, setForm] = useState<ProfileForm>(EMPTY_PROFILE_FORM);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    let cancelled = false;

    userApi
      .getProfile()
      .then((data) => {
        if (cancelled) return;
        setProfile(data);
        setForm(profileToForm(data));
      })
      .catch((error) => {
        if (!cancelled) {
          setMessage(getApiErrorMessage(error, 'Không thể tải hồ sơ.'));
        }
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const updateField = useCallback(
    (field: keyof ProfileForm, value: string) => {
      setForm((current) => ({ ...current, [field]: value }));
    },
    [],
  );

  const saveProfile = useCallback(async () => {
    setIsSaving(true);
    setMessage('');

    try {
      const updated = await userApi.updateProfile(formToProfileRequest(form));
      setProfile(updated);
      setForm(profileToForm(updated));
      setMessage('Đã lưu hồ sơ.');
    } catch (error) {
      setMessage(getApiErrorMessage(error, 'Không thể lưu hồ sơ.'));
    } finally {
      setIsSaving(false);
    }
  }, [form]);

  return {
    profile,
    form,
    isLoading,
    isSaving,
    message,
    updateField,
    saveProfile,
  };
}

