import { useCallback, useEffect, useState } from 'react';

import { adminApi } from '@/features/admin/api/adminApi';
import type {
  AdminExercise,
  AdminExerciseRequest,
  AdminUser,
  AdminWorkout,
} from '@/features/admin/types';
import type { UserRole } from '@/features/auth/types';
import { getApiErrorMessage } from '@/shared/api/apiError';

type AdminErrorMessages = {
  load: string;
  updateRole: string;
  deleteUser: string;
  saveExercise: string;
  deleteExercise: string;
};

export function useAdminData(messages: AdminErrorMessages) {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [exercises, setExercises] = useState<AdminExercise[]>([]);
  const [workouts, setWorkouts] = useState<AdminWorkout[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const [userData, exerciseData, workoutData] = await Promise.all([
        adminApi.getUsers(),
        adminApi.getExercises(),
        adminApi.getWorkouts(),
      ]);
      setUsers(userData);
      setExercises(exerciseData);
      setWorkouts(workoutData);
    } catch (caughtError) {
      setError(getApiErrorMessage(caughtError, messages.load));
    } finally {
      setIsLoading(false);
    }
  }, [messages.load]);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      void load();
    }, 0);
    return () => window.clearTimeout(timeoutId);
  }, [load]);

  const updateUserRole = async (userId: string, role: UserRole) => {
    try {
      const updated = await adminApi.updateUserRole(userId, role);
      setUsers((items) =>
        items.map((item) => (item.id === updated.id ? updated : item)),
      );
    } catch (caughtError) {
      setError(getApiErrorMessage(caughtError, messages.updateRole));
    }
  };

  const removeUser = async (userId: string) => {
    try {
      await adminApi.deleteUser(userId);
      setUsers((items) => items.filter((item) => item.id !== userId));
    } catch (caughtError) {
      setError(getApiErrorMessage(caughtError, messages.deleteUser));
    }
  };

  const saveExercise = async (
    exerciseId: string | null,
    request: AdminExerciseRequest,
  ) => {
    try {
      if (exerciseId) {
        const updated = await adminApi.updateExercise(exerciseId, request);
        setExercises((items) =>
          items.map((item) => (item.id === updated.id ? updated : item)),
        );
      } else {
        const created = await adminApi.createExercise(request);
        setExercises((items) => [created, ...items]);
      }
      return true;
    } catch (caughtError) {
      setError(getApiErrorMessage(caughtError, messages.saveExercise));
      return false;
    }
  };

  const removeExercise = async (exerciseId: string) => {
    try {
      await adminApi.deleteExercise(exerciseId);
      setExercises((items) =>
        items.filter((item) => item.id !== exerciseId),
      );
    } catch (caughtError) {
      setError(getApiErrorMessage(caughtError, messages.deleteExercise));
    }
  };

  return {
    users,
    exercises,
    workouts,
    isLoading,
    error,
    reload: load,
    updateUserRole,
    removeUser,
    saveExercise,
    removeExercise,
  };
}
