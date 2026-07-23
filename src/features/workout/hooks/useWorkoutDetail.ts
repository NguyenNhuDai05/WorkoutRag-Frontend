import { useCallback, useEffect, useState } from 'react';

import { getWorkoutHistory } from '@/features/workout/api/workoutApi';
import { type WorkoutPlan } from '@/features/workout/types';
import { normalizeWorkoutPlan } from '@/features/workout/lib/workoutNormalizer';
import {
  workoutProgressStorage,
  type WorkoutProgress,
} from '@/features/workout/workout-progress/lib/workoutProgressStorage';
import { getApiErrorMessage } from '@/shared/api/apiError';

const parseWorkoutPlan = (generatedJson: string): WorkoutPlan | null => {
  try {
    return normalizeWorkoutPlan(JSON.parse(generatedJson));
  } catch {
    return null;
  }
};

export function useWorkoutDetail(workoutId: string | undefined) {
  const [loadState, setLoadState] = useState<{
    workoutId: string | undefined;
    plan: WorkoutPlan | null;
    errorMessage: string;
    status: 'loading' | 'settled';
  }>({
    workoutId,
    plan: null,
    errorMessage: '',
    status: workoutId ? 'loading' : 'settled',
  });
  const [progress, setProgress] = useState<WorkoutProgress>({});

  useEffect(() => {
    let cancelled = false;

    if (!workoutId) {
      return;
    }

    getWorkoutHistory()
      .then((items) => {
        if (cancelled) return;

        const workout = items.find((item) => item.id === workoutId);
        const workoutPlan = workout
          ? parseWorkoutPlan(workout.generatedJson)
          : null;

        setLoadState({
          workoutId,
          plan: workoutPlan,
          errorMessage: workoutPlan ? '' : 'Không tìm thấy buổi tập.',
          status: 'settled',
        });
        setProgress(workoutProgressStorage.get(workoutId));
      })
      .catch((error) => {
        if (!cancelled) {
          setLoadState({
            workoutId,
            plan: null,
            errorMessage: getApiErrorMessage(
              error,
              'Không thể tải buổi tập.',
            ),
            status: 'settled',
          });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [workoutId]);

  const toggleExercise = useCallback(
    (exerciseIndex: number) => {
      if (!workoutId) return;

      setProgress((current) => {
        const next = {
          ...current,
          [exerciseIndex]: !current[exerciseIndex],
        };
        workoutProgressStorage.set(workoutId, next);
        return next;
      });
    },
    [workoutId],
  );

  return {
    plan: loadState.workoutId === workoutId ? loadState.plan : null,
    progress,
    isLoading:
      Boolean(workoutId) &&
      (loadState.workoutId !== workoutId || loadState.status === 'loading'),
    errorMessage: workoutId
      ? loadState.errorMessage
      : 'Mã buổi tập không hợp lệ.',
    toggleExercise,
  };
}
