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
