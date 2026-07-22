import { type WorkoutPlan } from '../api/workoutApi';

interface WorkoutDisplayProps {
    workout: WorkoutPlan;
}

export default function WorkoutDisplay({ workout }: WorkoutDisplayProps) {
    return (
        <div className="workout-card">
            <h2>{workout.workoutName}</h2>
            <div className="exercise-list">
                {workout.exercises.map((ex, index) => (
                    <div key={index} className="exercise-row">
                        <div className="exercise-header">
                            <span className="exercise-number">{index + 1}</span>
                            <h3>{ex.name}</h3>
                        </div>
                        <div className="exercise-metrics">
                            <span className="metric tag-primary">Số hiệp: {ex.sets}</span>
                            {ex.reps && <span className="metric tag-secondary">Số lần: {ex.reps}</span>}
                            {ex.time_minutes && <span className="metric tag-secondary">Thời gian: {ex.time_minutes} phút</span>}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
