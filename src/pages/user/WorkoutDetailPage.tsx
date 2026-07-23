import { useEffect, useState } from "react";
import { ArrowLeft, CheckCircle2, Circle, Loader2 } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { getWorkoutHistory } from "../../api/workoutApi";
import { normalizeWorkoutPlan, type WorkoutPlan } from "../../api/types";
import "./WorkoutDetailPage.css";
export default function WorkoutDetailPage() {
  const { id } = useParams();
  const [plan, setPlan] = useState<WorkoutPlan | null>(null);
  const [done, setDone] = useState<Record<number, boolean>>({});
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    if (!id) return;
    getWorkoutHistory()
      .then((items) => {
        const item = items.find((x) => x.id === id);
        if (item) {
          setPlan(normalizeWorkoutPlan(JSON.parse(item.generatedJson)));
          const saved = localStorage.getItem(`workout_progress_${id}`);
          if (saved) setDone(JSON.parse(saved));
        }
      })
      .finally(() => setLoading(false));
  }, [id]);
  const toggle = (i: number) =>
    setDone((p) => {
      const n = { ...p, [i]: !p[i] };
      if (id) localStorage.setItem(`workout_progress_${id}`, JSON.stringify(n));
      return n;
    });
  if (loading)
    return (
      <div className="detail-page">
        <Loader2 className="spinner" />
      </div>
    );
  if (!plan)
    return (
      <div className="detail-page">
        <p>Không tìm thấy buổi tập.</p>
        <Link to="/dashboard">Quay lại</Link>
      </div>
    );
  return (
    <div className="detail-page">
      <Link to="/dashboard" className="back-link">
        <ArrowLeft size={16} /> Lịch sử workout
      </Link>
      <div className="detail-card glass-panel">
        <h1>{plan.workoutName}</h1>
        <p className="text-secondary">
          {plan.goal || "Giáo án cá nhân hóa"} ·{" "}
          {plan.duration
            ? `${plan.duration} phút`
            : `${plan.exercises.length} bài tập`}
        </p>
        <div className="detail-list">
          {plan.exercises.map((ex, i) => (
            <button
              className={`detail-exercise ${done[i] ? "completed" : ""}`}
              key={`${ex.name}-${i}`}
              onClick={() => toggle(i)}
            >
              {done[i] ? <CheckCircle2 /> : <Circle />}
              <span>
                <b>{ex.name}</b>
                <small>
                  {ex.sets} hiệp {ex.reps ? `× ${ex.reps}` : ""}
                  {ex.rest ? ` · Nghỉ ${ex.rest}` : ""}
                </small>
                {ex.notes && <small>{ex.notes}</small>}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
