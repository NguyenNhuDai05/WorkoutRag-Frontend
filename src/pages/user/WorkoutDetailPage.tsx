import { useEffect, useState } from "react";
import { ArrowLeft, CheckCircle2, Circle, Loader2 } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { getWorkoutHistory } from "../../api/workoutApi";
import { normalizeWorkoutPlan, type WorkoutPlan } from "../../api/types";
import { useLanguage } from "../../context/LanguageContext";
import "./WorkoutDetailPage.css";
export default function WorkoutDetailPage() {
  const { text } = useLanguage();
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
        <p>{text("Không tìm thấy buổi tập.", "Workout not found.")}</p>
        <Link to="/dashboard">{text("Quay lại", "Go back")}</Link>
      </div>
    );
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
                  {ex.sets} {text("hiệp", "sets")} {ex.reps ? `× ${ex.reps}` : ""}
                  {ex.rest ? ` · ${text("Nghỉ", "Rest")} ${ex.rest}` : ""}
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
