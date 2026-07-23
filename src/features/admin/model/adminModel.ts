import type { AdminExerciseRequest } from '@/features/admin/types';

export type AdminTab = 'overview' | 'users' | 'exercises' | 'workouts';
export type ExerciseSuggestionField =
  | 'equipment'
  | 'difficultyLevel'
  | 'movementPattern'
  | 'exerciseType';
export type ExerciseFilters = Record<ExerciseSuggestionField, string>;
export type UserSort = 'newest' | 'oldest' | 'name';
export type WorkoutPeriod = 'all' | 'today' | '7days' | '30days';
export type WorkoutSort = 'newest' | 'oldest' | 'user';

export const EMPTY_EXERCISE: AdminExerciseRequest = {
  name: '',
  description: '',
  equipment: 'Bodyweight',
  difficultyLevel: 'Beginner',
  movementPattern: 'Push',
  exerciseType: 'Compound',
  musclesTargeted: [],
};

export const DEFAULT_EXERCISE_SUGGESTIONS: Record<
  ExerciseSuggestionField,
  string[]
> = {
  equipment: [
    'Bodyweight',
    'Dumbbell',
    'Barbell',
    'Resistance Band',
    'Kettlebell',
    'Cable',
    'Machine',
    'Bench',
    'Box',
  ],
  difficultyLevel: ['Beginner', 'Intermediate', 'Advanced', 'Elite'],
  movementPattern: [
    'Push',
    'Pull',
    'Squat',
    'Hinge',
    'Lunge',
    'Carry',
    'Core',
    'Rotation',
    'Locomotion',
  ],
  exerciseType: [
    'Compound',
    'Isolation',
    'Mobility',
    'Plyometric',
    'Cardio',
    'Corrective',
    'Warm-up',
  ],
};

export const EMPTY_EXERCISE_FILTERS: ExerciseFilters = {
  equipment: '',
  difficultyLevel: '',
  movementPattern: '',
  exerciseType: '',
};

