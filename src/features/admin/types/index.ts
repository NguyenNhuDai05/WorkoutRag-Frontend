import type { UserRole } from '@/features/auth/types';

export interface AdminUser {
  id: string;
  username: string;
  email: string;
  role: UserRole;
  athleticLevel: string;
  createdAt: string;
}
export interface AdminExercise {
  id: string;
  name: string;
  description: string;
  equipment: string;
  difficultyLevel: string;
  movementPattern: string;
  exerciseType: string;
  musclesTargeted: string[];
  createdAt: string;
}
export interface AdminExerciseRequest {
  name: string;
  description: string;
  equipment: string;
  difficultyLevel: string;
  movementPattern: string;
  exerciseType: string;
  musclesTargeted: string[];
}
export interface AdminWorkout {
  id: string;
  userId: string;
  username: string;
  email: string;
  userPrompt: string;
  equipmentFilter: string;
  rawAiJson: string | null;
  createdAt: string;
}
