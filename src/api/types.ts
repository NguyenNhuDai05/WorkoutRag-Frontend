export type UserRole = 'customer' | 'admin';

export interface RegisterRequest {
  username: string;
  email: string;
  password: string;
}

export interface RegisterResponse {
  message: string;
  userId: string;
  role: UserRole;
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  message: string;
  token: string;
  userId: string;
  role: UserRole;
  hasCompletedOnboarding?: boolean;
}

export interface UpdateUserProfileRequest {
  age?: number;
  weightKg?: number;
  heightCm?: number;
  gender?: string;
}

export interface DailyMovementProfile {
  sittingHoursPerDay: number;
  standingHoursPerDay: number;
  walkingHoursPerDay?: number;
  physicalLaborHoursPerDay: number;
}

export interface OccupationalStressProfile {
  repetitiveLifting: boolean;
  repetitiveBending: boolean;
  overheadWork: boolean;
  oneSidedLoadCarrying: boolean;
  prolongedSitting?: boolean;
  prolongedStanding?: boolean;
  frequentStairClimbing: boolean;
}

export interface RecoveryProfile {
  averageSleepHours: number;
  stressLevel: number;
  feelsFatiguedAfterWork: boolean;
  hasChronicPain?: boolean;
}

export interface DailyHabitProfile {
  dailyStepCount: number;
  stretchesRegularly?: boolean;
  takesMovementBreaks: boolean;
  waterIntakeLiters: number;
  screenTimeHours: number;
}

export interface PainAssessment {
  neckPain: boolean;
  shoulderPain: boolean;
  upperBackPain?: boolean;
  lowerBackPain: boolean;
  kneePain: boolean;
  anklePain: boolean;
}

export interface LifestyleRequest {
  occupation: string;
  movement: DailyMovementProfile;
  stressors: OccupationalStressProfile;
  recovery: RecoveryProfile;
  habits: DailyHabitProfile;
  pain: PainAssessment;
}

export interface LifestyleProfileResponse extends LifestyleRequest {
  id: string;
  userId: string;
}

export interface UserProfileResponse {
  id: string;
  username: string;
  email: string;
  role: UserRole;
  age: number | null;
  weightKg: number | null;
  heightCm: number | null;
  gender: string | null;
  athleticLevel: string;
  lifestyleProfile: LifestyleProfileResponse | null;
  computedBiomechanicalNeeds: string[];
  createdAt: string;
}

export interface BenchmarkRequest {
  username?: string;
  gender: string;
  pushUpsMax: number;
  pullUpsMax: number;
  plankHoldSeconds: number;
  squatReps: number;
  broadJumpCm: number;
  oneKmRunTimeSeconds: number;
  canDeepSquat: boolean;
  canTouchToes: boolean;
  canPerformWallSlide: boolean;
  canReachHandsBehindBack: boolean;
  averageSleepHours: number;
  stressLevel: number;
  age?: number;
  weightKg?: number;
  heightCm?: number;
}

export interface FitnessAssessmentResult {
  totalScore: number;
  level: string;
  strengthScore: number;
  powerScore: number;
  enduranceScore: number;
  mobilityScore: number;
  recoveryScore: number;
  weakAreas: string[];
  strongAreas: string[];
}

export interface BenchmarkResponse {
  message: string;
  userId: string;
  assessment: FitnessAssessmentResult;
}

export interface LifestyleResponse {
  message: string;
  biomechanicalDirectives: string[];
}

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

type UnknownRecord = Record<string, unknown>;

const asRecord = (value: unknown): UnknownRecord | null => {
  return value !== null && typeof value === 'object' ? value as UnknownRecord : null;
};

const asString = (value: unknown): string | undefined => {
  return typeof value === 'string' && value.trim() ? value : undefined;
};

const asNumber = (value: unknown): number | undefined => {
  return typeof value === 'number' && Number.isFinite(value) ? value : undefined;
};

const normalizeExercise = (value: unknown): WorkoutExercise | null => {
  const item = asRecord(value);
  if (!item) return null;

  const name = asString(item.name) ?? asString(item.exerciseName);
  if (!name) return null;

  const sets = asNumber(item.sets) ?? asNumber(item.recommendedSets) ?? 0;
  const reps = asString(item.reps) ?? asString(item.rep_range) ?? asString(item.recommendedReps);
  const rest = asString(item.rest) ?? asString(item.restTime);
  const notes = asString(item.notes) ?? asString(item.description);

  return {
    name,
    sets,
    ...(reps ? { reps } : {}),
    ...(rest ? { rest } : {}),
    ...(notes ? { notes } : {}),
    ...(asNumber(item.time_minutes) !== undefined ? { time_minutes: asNumber(item.time_minutes) } : {}),
  };
};

export const normalizeWorkoutPlan = (value: unknown): WorkoutPlan | null => {
  const root = asRecord(value);
  if (!root) return null;

  const workoutName = asString(root.workoutName) ?? asString(root.plan_title) ?? asString(root.title);
  if (!workoutName) return null;

  const directExercises = Array.isArray(root.exercises) ? root.exercises : [];
  const workoutDays = Array.isArray(root.workouts) ? root.workouts : [];
  const nestedExercises = workoutDays.flatMap((day) => {
    const dayRecord = asRecord(day);
    return dayRecord && Array.isArray(dayRecord.exercises) ? dayRecord.exercises : [];
  });
  const exercises = [...directExercises, ...nestedExercises]
    .map(normalizeExercise)
    .filter((exercise): exercise is WorkoutExercise => exercise !== null);

  return {
    workoutName,
    exercises,
    ...(asNumber(root.duration) !== undefined ? { duration: asNumber(root.duration) } : {}),
    ...(asNumber(root.durationMinutes) !== undefined ? { duration: asNumber(root.durationMinutes) } : {}),
    ...(asString(root.goal) ? { goal: asString(root.goal) } : {}),
  };
};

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

export interface AdminUser { id: string; username: string; email: string; role: UserRole; athleticLevel: string; createdAt: string; }
export interface AdminExercise { id: string; name: string; description: string; equipment: string; difficultyLevel: string; movementPattern: string; exerciseType: string; musclesTargeted: string[]; createdAt: string; }
export interface AdminExerciseRequest { name: string; description: string; equipment: string; difficultyLevel: string; movementPattern: string; exerciseType: string; musclesTargeted: string[]; }
export interface AdminWorkout { id: string; userId: string; username: string; email: string; userPrompt: string; equipmentFilter: string; rawAiJson: string | null; createdAt: string; }
