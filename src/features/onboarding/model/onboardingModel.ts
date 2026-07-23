import type {
  BenchmarkRequest,
  LifestyleProfileResponse,
  LifestyleRequest,
} from '@/features/onboarding/types';

export type AthleteProfileForm = {
  age: number | null;
  weightKg: number | null;
  heightCm: number | null;
  gender: string | null;
};

export type CompleteAthleteProfile = {
  age: number;
  weightKg: number;
  heightCm: number;
  gender: string;
};

export type BenchmarkFormState = {
  pushUpsMax: number;
  pullUpsMax: number;
  broadJumpCm: number | '';
  plankHoldSeconds: number;
  squatReps: number;
  oneKmRunTimeSeconds: number | '';
  canDeepSquat: boolean | null;
  canTouchToes: boolean | null;
  canPerformWallSlide: boolean | null;
  canReachHandsBehindBack: boolean | null;
  averageSleepHours: number | '';
  stressLevel: number | '';
};

export const EMPTY_BENCHMARK: BenchmarkFormState = {
  pushUpsMax: 20,
  pullUpsMax: 5,
  broadJumpCm: '',
  plankHoldSeconds: 60,
  squatReps: 30,
  oneKmRunTimeSeconds: '',
  canDeepSquat: null,
  canTouchToes: null,
  canPerformWallSlide: null,
  canReachHandsBehindBack: null,
  averageSleepHours: '',
  stressLevel: '',
};

export const DEFAULT_LIFESTYLE: LifestyleRequest = {
  occupation: 'DeskWorker',
  movement: {
    sittingHoursPerDay: 8,
    standingHoursPerDay: 1,
    physicalLaborHoursPerDay: 0,
  },
  stressors: {
    oneSidedLoadCarrying: false,
    repetitiveBending: false,
    repetitiveLifting: false,
    overheadWork: false,
    frequentStairClimbing: false,
  },
  recovery: {
    averageSleepHours: 7,
    feelsFatiguedAfterWork: true,
    stressLevel: 6,
  },
  habits: {
    dailyStepCount: 4000,
    takesMovementBreaks: false,
    waterIntakeLiters: 1.5,
    screenTimeHours: 10,
  },
  pain: {
    lowerBackPain: false,
    neckPain: true,
    shoulderPain: false,
    kneePain: false,
    anklePain: false,
  },
};

export const isProfileComplete = (
  profile: AthleteProfileForm,
): profile is CompleteAthleteProfile =>
  profile.age !== null &&
  profile.weightKg !== null &&
  profile.heightCm !== null &&
  Boolean(profile.gender);

export const isBenchmarkComplete = (
  benchmark: BenchmarkFormState,
): boolean =>
  benchmark.broadJumpCm !== '' &&
  benchmark.oneKmRunTimeSeconds !== '' &&
  benchmark.averageSleepHours !== '' &&
  benchmark.stressLevel !== '' &&
  benchmark.canDeepSquat !== null &&
  benchmark.canTouchToes !== null &&
  benchmark.canPerformWallSlide !== null &&
  benchmark.canReachHandsBehindBack !== null;

export const toBenchmarkRequest = (
  profile: CompleteAthleteProfile,
  benchmark: BenchmarkFormState,
): BenchmarkRequest => ({
  ...benchmark,
  broadJumpCm: Number(benchmark.broadJumpCm),
  oneKmRunTimeSeconds: Number(benchmark.oneKmRunTimeSeconds),
  averageSleepHours: Number(benchmark.averageSleepHours),
  stressLevel: Number(benchmark.stressLevel),
  canDeepSquat: benchmark.canDeepSquat === true,
  canTouchToes: benchmark.canTouchToes === true,
  canPerformWallSlide: benchmark.canPerformWallSlide === true,
  canReachHandsBehindBack: benchmark.canReachHandsBehindBack === true,
  age: profile.age,
  weightKg: profile.weightKg,
  heightCm: profile.heightCm,
  gender: profile.gender,
});

export const mergeLifestyleProfile = (
  current: LifestyleRequest,
  saved: LifestyleProfileResponse,
): LifestyleRequest => ({
  ...current,
  occupation: saved.occupation ?? current.occupation,
  movement: { ...current.movement, ...saved.movement },
  stressors: { ...current.stressors, ...saved.stressors },
  recovery: { ...current.recovery, ...saved.recovery },
  habits: { ...current.habits, ...saved.habits },
  pain: { ...current.pain, ...saved.pain },
});

export const isDuplicateLifestyleError = (message: string): boolean => {
  const normalized = message.toLowerCase();
  return (
    normalized.includes('unique constraint') ||
    normalized.includes('duplicate key') ||
    normalized.includes('ix_userlifestyleprofile_userid')
  );
};
