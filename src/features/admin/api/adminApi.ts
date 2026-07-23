import { apiClient } from '@/shared/api/httpClient';
import type {
  AdminExercise,
  AdminExerciseRequest,
  AdminUser,
  AdminWorkout,
} from '../types';
import type { UserRole } from '@/features/auth/types';

export const adminApi = {
  checkAccess: async () =>
    (await apiClient.get<{ message: string }>('/api/auth/admin/status')).data,
  getUsers: async (): Promise<AdminUser[]> =>
    (await apiClient.get<AdminUser[]>('/api/user/admin')).data,
  updateUserRole: async (id: string, role: UserRole): Promise<AdminUser> =>
    (await apiClient.patch<AdminUser>(`/api/auth/users/${id}/role`, { role }))
      .data,
  deleteUser: async (id: string) => {
    await apiClient.delete(`/api/user/admin/${id}`);
  },
  getExercises: async (): Promise<AdminExercise[]> =>
    (await apiClient.get<AdminExercise[]>('/api/exercise')).data,
  createExercise: async (data: AdminExerciseRequest): Promise<AdminExercise> =>
    (await apiClient.post<AdminExercise>('/api/exercise', data)).data,
  updateExercise: async (
    id: string,
    data: AdminExerciseRequest,
  ): Promise<AdminExercise> =>
    (await apiClient.put<AdminExercise>(`/api/exercise/${id}`, data)).data,
  deleteExercise: async (id: string) => {
    await apiClient.delete(`/api/exercise/${id}`);
  },
  getWorkouts: async (): Promise<AdminWorkout[]> =>
    (await apiClient.get<AdminWorkout[]>('/api/workout/admin/history')).data,
};
