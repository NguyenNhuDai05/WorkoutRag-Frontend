import { useState } from 'react';

import {
  EMPTY_EXERCISE_FILTERS,
  type ExerciseFilters,
  type ExerciseSuggestionField,
  type UserSort,
  type WorkoutPeriod,
  type WorkoutSort,
} from '../model/adminModel';

export function useAdminFilters() {
  const [search, setSearch] = useState('');
  const [exerciseFilters, setExerciseFilters] = useState<ExerciseFilters>(
    EMPTY_EXERCISE_FILTERS,
  );
  const [userRoleFilter, setUserRoleFilter] = useState('');
  const [userLevelFilter, setUserLevelFilter] = useState('');
  const [userSort, setUserSort] = useState<UserSort>('newest');
  const [workoutEquipmentFilter, setWorkoutEquipmentFilter] = useState('');
  const [workoutPeriod, setWorkoutPeriod] =
    useState<WorkoutPeriod>('all');
  const [workoutSort, setWorkoutSort] = useState<WorkoutSort>('newest');

  const updateExerciseFilter = (
    field: ExerciseSuggestionField,
    value: string,
  ) => {
    setExerciseFilters((current) => ({ ...current, [field]: value }));
  };

  const clearSearch = () => setSearch('');

  return {
    search,
    setSearch,
    clearSearch,
    exerciseFilters,
    setExerciseFilters,
    updateExerciseFilter,
    userRoleFilter,
    setUserRoleFilter,
    userLevelFilter,
    setUserLevelFilter,
    userSort,
    setUserSort,
    workoutEquipmentFilter,
    setWorkoutEquipmentFilter,
    workoutPeriod,
    setWorkoutPeriod,
    workoutSort,
    setWorkoutSort,
  };
}

