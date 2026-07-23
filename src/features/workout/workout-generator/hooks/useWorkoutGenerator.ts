import { useCallback, useEffect, useMemo, useState } from 'react';

import {
  generateWorkout,
  saveWorkout,
} from '@/features/workout/api/workoutApi';
import type { WorkoutPlan } from '@/features/workout/types';
import { getApiErrorMessage } from '@/shared/api/apiError';

import { workoutDraftStorage } from '../lib/workoutDraftStorage';

type WorkoutGeneratorMessages = {
  generateError: string;
  saveError: string;
};

export function useWorkoutGenerator(
  messages: WorkoutGeneratorMessages,
  onAccepted: () => void,
) {
  const [draft] = useState(workoutDraftStorage.get);
  const [goal, setGoal] = useState(draft.goal);
  const [selectedEquipment, setSelectedEquipment] = useState<string[]>(
    draft.equipment,
  );
  const [workoutResult, setWorkoutResult] = useState<WorkoutPlan | null>(null);
  const [feedback, setFeedback] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isAdjusting, setIsAdjusting] = useState(false);
  const [hasGenerated, setHasGenerated] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const equipment = useMemo(
    () => selectedEquipment.join(', '),
    [selectedEquipment],
  );

  useEffect(() => {
    workoutDraftStorage.set({ goal, equipment: selectedEquipment });
  }, [goal, selectedEquipment]);

  const generate = useCallback(
    async (isAdjustment = false) => {
      if (!goal || (isAdjustment && !workoutResult)) return;

      setIsGenerating(true);
      setError(null);
      if (!isAdjustment) setHasGenerated(false);

      try {
        const generated = await generateWorkout({
          goal,
          availableEquipment: equipment || 'Bodyweight',
          useRag: true,
          ...(isAdjustment && workoutResult
            ? {
                previousWorkoutJson: JSON.stringify(workoutResult),
                userFeedback: feedback,
              }
            : {}),
        });

        setWorkoutResult(generated);
        setHasGenerated(true);
        setIsAdjusting(false);
        setFeedback('');
        workoutDraftStorage.clear();
      } catch (caughtError) {
        setError(getApiErrorMessage(caughtError, messages.generateError));
      } finally {
        setIsGenerating(false);
      }
    },
    [equipment, feedback, goal, messages.generateError, workoutResult],
  );

  const accept = useCallback(async () => {
    if (!workoutResult) return;

    setIsSaving(true);
    setError(null);

    try {
      await saveWorkout({
        prompt: goal,
        equipment: equipment || 'Bodyweight',
        workoutJson: JSON.stringify(workoutResult),
      });
      onAccepted();
    } catch (caughtError) {
      setError(getApiErrorMessage(caughtError, messages.saveError));
    } finally {
      setIsSaving(false);
    }
  }, [equipment, goal, messages.saveError, onAccepted, workoutResult]);

  return {
    goal,
    setGoal,
    selectedEquipment,
    setSelectedEquipment,
    equipment,
    workoutResult,
    feedback,
    setFeedback,
    isGenerating,
    isSaving,
    isAdjusting,
    setIsAdjusting,
    hasGenerated,
    error,
    generate,
    accept,
  };
}
