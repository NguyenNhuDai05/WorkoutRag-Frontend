import { ArrowLeft, CheckCircle2, Circle, Loader2 } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';

import { useWorkoutDetail } from '@/features/workout-detail/hooks/useWorkoutDetail';

import './WorkoutDetailPage.css';

export default function WorkoutDetailPage() {
  const { id } = useParams();
  const { plan, progress, isLoading, errorMessage, toggleExercise } =
    useWorkoutDetail(id);

  if (isLoading) {
    return (
      <div className="detail-page">
        <Loader2 className="spinner" />
      </div>
    );
  }

  if (!plan) {
    return (
      <div className="detail-page">
        <p>{errorMessage || 'Không tìm thấy buổi tập.'}</p>
        <Link to="/dashboard">Quay lại</Link>
      </div>
    );
  }

  return (
    <div className="detail-page">
      <Link to="/dashboard" className="back-link">
        <ArrowLeft size={16} /> Lịch sử workout
      </Link>

      <div className="detail-card glass-panel">
        <h1>{plan.workoutName}</h1>
        <p className="text-secondary">
          {plan.goal || 'Giáo án cá nhân hóa'} · {plan.exercises.length} bài tập
        </p>

        <div className="detail-list">
          {plan.exercises.map((exercise, index) => {
            const isCompleted = Boolean(progress[index]);

            return (
              <button
                type="button"
                className={`detail-exercise ${isCompleted ? 'completed' : ''}`}
                key={`${exercise.name}-${index}`}
                onClick={() => toggleExercise(index)}
              >
                {isCompleted ? <CheckCircle2 /> : <Circle />}
                <span>
                  <b>{exercise.name}</b>
                  <small>
                    {exercise.sets} hiệp{' '}
                    {exercise.reps ? `× ${exercise.reps}` : ''}
                    {exercise.rest ? ` · Nghỉ ${exercise.rest}` : ''}
                  </small>
                  {exercise.notes && <small>{exercise.notes}</small>}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
