export interface GenerateWorkoutRequest {
  goal: string;
  availableEquipment: string;
  useRag?: boolean;
  previousWorkoutJson?: string;
  userFeedback?: string;
}

export interface WorkoutExercise {
  name: string;
  sets: number;
  reps?: string;
  rest?: string;
  notes?: string;
  time_minutes?: number;
}

export interface WorkoutPlan {
  workoutName: string;
  duration?: number;
  goal?: string;
  exercises: WorkoutExercise[];
}

export interface WorkoutHistoryResponse {
  id: string;
  userId: string;
  userPrompt: string;
  equipmentFilter: string;
  rawAiJson: string | null;
  createdAt: string;
}

export interface WorkoutHistory {
  id: string;
  date: string;
  generatedJson: string;
  userPrompt: string;
  equipmentFilter: string;
}

export interface SaveWorkoutRequest {
  prompt: string;
  equipment: string;
  workoutJson: string;
}

export interface SaveWorkoutResponse {
  message: string;
}
