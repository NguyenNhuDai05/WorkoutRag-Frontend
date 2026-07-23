export type WorkoutDraft = {
  goal: string;
  equipment: string[];
};

const STORAGE_KEY = 'workout_generator_draft';
const EMPTY_DRAFT: WorkoutDraft = { goal: '', equipment: [] };

export const workoutDraftStorage = {
  get(): WorkoutDraft {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (!stored) return EMPTY_DRAFT;

      const value = JSON.parse(stored) as {
        goal?: unknown;
        equipment?: unknown;
      };
      const goal = typeof value.goal === 'string' ? value.goal : '';
      const equipment =
        typeof value.equipment === 'string'
          ? value.equipment
              .split(',')
              .map((item) => item.trim())
              .filter(Boolean)
          : Array.isArray(value.equipment)
            ? value.equipment.filter(
                (item): item is string => typeof item === 'string',
              )
            : [];

      return { goal, equipment };
    } catch {
      return EMPTY_DRAFT;
    }
  },

  set(draft: WorkoutDraft) {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        goal: draft.goal,
        equipment: draft.equipment.join(', '),
      }),
    );
  },

  clear() {
    localStorage.removeItem(STORAGE_KEY);
  },
};

