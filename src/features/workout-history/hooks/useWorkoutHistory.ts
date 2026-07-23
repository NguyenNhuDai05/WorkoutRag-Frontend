import { useEffect, useState } from 'react';

import {
  getWorkoutHistory,
  type WorkoutHistory,
} from '@/api/workoutApi';
import {
  workoutProgressStorage,
  type WorkoutProgress,
} from '@/features/workout-progress/lib/workoutProgressStorage';
import { getApiErrorMessage } from '@/shared/api/apiError';

type WorkoutProgressById = Record<string, WorkoutProgress>;

export function useWorkoutHistory(errorFallback: string) {
  const [historyItems, setHistoryItems] = useState<WorkoutHistory[]>([]);
  const [historyProgress, setHistoryProgress] =
    useState<WorkoutProgressById>({});
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    getWorkoutHistory()
      .then((items) => {
        if (cancelled) return;

        setHistoryItems(items);
        setHistoryProgress(
          Object.fromEntries(
            items.map((item) => [
              item.id,
              workoutProgressStorage.get(item.id),
            ]),
          ),
        );
      })
      .catch((caughtError) => {
        if (!cancelled) {
          setError(getApiErrorMessage(caughtError, errorFallback));
        }
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [errorFallback]);

  return {
    historyItems,
    historyProgress,
    setHistoryProgress,
    isLoading,
    error,
  };
}
