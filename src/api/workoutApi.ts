import { apiClient } from '@/shared/api/httpClient';
import { normalizeWorkoutPlan } from './types';
import type {
  GenerateWorkoutRequest,
  SaveWorkoutRequest,
  SaveWorkoutResponse,
  WorkoutHistory,
  WorkoutHistoryResponse,
  WorkoutPlan,
} from './types';

export type {
  GenerateWorkoutRequest,
  SaveWorkoutRequest,
  WorkoutExercise,
  WorkoutHistory,
  WorkoutHistoryResponse,
  WorkoutPlan,
  normalizeWorkoutPlan,
} from './types';

export const generateWorkout = async (request: GenerateWorkoutRequest): Promise<WorkoutPlan> => {
  const response = await apiClient.post<unknown>('/api/workout/generate', request);
  const workout = normalizeWorkoutPlan(response.data);
  if (!workout) {
    throw new Error('Backend trả về giáo án không hợp lệ. Không tìm thấy tên giáo án.');
  }
  return workout;
};

export const getWorkoutHistory = async (): Promise<WorkoutHistory[]> => {
  const response = await apiClient.get<WorkoutHistoryResponse[]>('/api/workout/history');

  return response.data.map((item) => ({
    id: item.id,
    date: item.createdAt,
    generatedJson: item.rawAiJson ?? '',
    userPrompt: item.userPrompt,
    equipmentFilter: item.equipmentFilter,
  }));
};

export const saveWorkout = async (request: SaveWorkoutRequest): Promise<void> => {
  await apiClient.post<SaveWorkoutResponse>('/api/workout/save', request);
};
