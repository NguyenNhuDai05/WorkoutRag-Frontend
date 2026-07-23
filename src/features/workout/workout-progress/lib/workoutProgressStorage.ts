export type WorkoutProgress = Record<number, boolean>;

const getStorageKey = (workoutId: string) =>
  `workout_progress_${workoutId}`;

export const workoutProgressStorage = {
  get(workoutId: string): WorkoutProgress {
    try {
      const stored = localStorage.getItem(getStorageKey(workoutId));
      return stored ? (JSON.parse(stored) as WorkoutProgress) : {};
    } catch {
      return {};
    }
  },

  set(workoutId: string, progress: WorkoutProgress) {
    localStorage.setItem(getStorageKey(workoutId), JSON.stringify(progress));
  },
};

