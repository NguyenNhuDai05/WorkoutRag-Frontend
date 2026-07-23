import type {
  WorkoutExercise,
  WorkoutPlan,
} from '@/features/workout/types';

type UnknownRecord = Record<string, unknown>;

const asRecord = (value: unknown): UnknownRecord | null => {
  return value !== null && typeof value === "object"
    ? (value as UnknownRecord)
    : null;
};

const asString = (value: unknown): string | undefined => {
  return typeof value === "string" && value.trim() ? value : undefined;
};

const asNumber = (value: unknown): number | undefined => {
  return typeof value === "number" && Number.isFinite(value)
    ? value
    : undefined;
};

const normalizeExercise = (value: unknown): WorkoutExercise | null => {
  const item = asRecord(value);
  if (!item) return null;

  const name = asString(item.name) ?? asString(item.exerciseName);
  if (!name) return null;

  const sets = asNumber(item.sets) ?? asNumber(item.recommendedSets) ?? 0;
  const reps =
    asString(item.reps) ??
    asString(item.rep_range) ??
    asString(item.recommendedReps);
  const rest = asString(item.rest) ?? asString(item.restTime);
  const notes = asString(item.notes) ?? asString(item.description);

  return {
    name,
    sets,
    ...(reps ? { reps } : {}),
    ...(rest ? { rest } : {}),
    ...(notes ? { notes } : {}),
    ...(asNumber(item.time_minutes) !== undefined
      ? { time_minutes: asNumber(item.time_minutes) }
      : {}),
  };
};

export const normalizeWorkoutPlan = (value: unknown): WorkoutPlan | null => {
  const root = asRecord(value);
  if (!root) return null;

  const workoutName =
    asString(root.workoutName) ??
    asString(root.plan_title) ??
    asString(root.title);
  if (!workoutName) return null;

  const directExercises = Array.isArray(root.exercises) ? root.exercises : [];
  const workoutDays = Array.isArray(root.workouts) ? root.workouts : [];
  const nestedExercises = workoutDays.flatMap((day) => {
    const dayRecord = asRecord(day);
    return dayRecord && Array.isArray(dayRecord.exercises)
      ? dayRecord.exercises
      : [];
  });
  const exercises = [...directExercises, ...nestedExercises]
    .map(normalizeExercise)
    .filter((exercise): exercise is WorkoutExercise => exercise !== null);

  return {
    workoutName,
    exercises,
    ...(asNumber(root.duration) !== undefined
      ? { duration: asNumber(root.duration) }
      : {}),
    ...(asNumber(root.durationMinutes) !== undefined
      ? { duration: asNumber(root.durationMinutes) }
      : {}),
    ...(asString(root.goal) ? { goal: asString(root.goal) } : {}),
  };
};