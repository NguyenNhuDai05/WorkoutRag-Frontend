import {
  EMPTY_BENCHMARK,
  type BenchmarkFormState,
} from '../model/onboardingModel';

const getStorageKey = (username: string | null) =>
  `workoutrag_benchmark_${username ?? 'current-user'}`;

export const benchmarkStorage = {
  get(username: string | null): BenchmarkFormState {
    try {
      const saved = localStorage.getItem(getStorageKey(username));
      return saved
        ? {
            ...EMPTY_BENCHMARK,
            ...(JSON.parse(saved) as Partial<BenchmarkFormState>),
          }
        : { ...EMPTY_BENCHMARK };
    } catch {
      return { ...EMPTY_BENCHMARK };
    }
  },

  set(username: string | null, benchmark: BenchmarkFormState) {
    localStorage.setItem(
      getStorageKey(username),
      JSON.stringify(benchmark),
    );
  },
};
