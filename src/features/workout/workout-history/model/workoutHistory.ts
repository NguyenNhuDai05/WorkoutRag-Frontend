import type { WorkoutPlan } from '@/features/workout/types';
import { normalizeWorkoutPlan } from '@/features/workout/lib/workoutNormalizer';

import type { WorkoutProgress } from '@/features/workout/workout-progress/lib/workoutProgressStorage';

export type WorkoutStatus = 'not-started' | 'in-progress' | 'completed';

export type WorkoutProgressSummary = {
  total: number;
  completed: number;
  percentage: number;
  status: WorkoutStatus;
};

export const parseWorkoutPlanJson = (json: string): WorkoutPlan | null => {
  try {
    return normalizeWorkoutPlan(JSON.parse(json));
  } catch {
    return null;
  }
};

export const calculateWorkoutProgress = (
  plan: WorkoutPlan | null,
  progress: WorkoutProgress = {},
): WorkoutProgressSummary => {
  const total = plan?.exercises.length ?? 0;
  const completed = Math.min(
    total,
    Object.values(progress).filter(Boolean).length,
  );
  const percentage = total
    ? Math.min(100, Math.round((completed / total) * 100))
    : 0;
  const status: WorkoutStatus =
    completed === 0
      ? 'not-started'
      : completed >= total
        ? 'completed'
        : 'in-progress';

  return { total, completed, percentage, status };
};

