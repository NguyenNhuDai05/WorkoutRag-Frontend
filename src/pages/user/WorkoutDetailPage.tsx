
import { useWorkoutDetail } from '@/features/workout/hooks/useWorkoutDetail';
import './WorkoutDetailPage.css';
import { ArrowLeft, CheckCircle2, Circle, Loader2 } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { useLanguage } from "../../context/LanguageContext";
import "./WorkoutDetailPage.css";
export default function WorkoutDetailPage() {
  const { text } = useLanguage();
  const { id } = useParams();
  const { plan, progress, isLoading, toggleExercise } =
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
        <p>{text("Không tìm thấy buổi tập.", "Workout not found.")}</p>
        <Link to="/dashboard">{text("Quay lại", "Go back")}</Link>
      </div>
    );
  }

  return (
    <div className="detail-page">
      <Link to="/dashboard" className="back-link">
        <ArrowLeft size={16} /> {text("Lịch sử workout", "Workout history")}
      </Link>

      <div className="detail-card glass-panel">
        <h1>{plan.workoutName}</h1>
        <p className="text-secondary">
          {plan.goal || text("Giáo án cá nhân hóa", "Personalized plan")} ·{" "}
          {plan.exercises.length} {text("bài tập", "exercises")}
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
