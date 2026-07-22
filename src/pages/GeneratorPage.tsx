import React, { useState } from 'react';
import { Send, Loader2, Sparkles, Brain, ArrowLeft, CheckCircle, RefreshCcw, AlertTriangle } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import NavBar from '../components/NavBar';
import { generateWorkout, saveWorkout, type WorkoutPlan } from '../api/workoutApi';
import './GeneratorPage.css';

export default function GeneratorPage() {
  const navigate = useNavigate();
  const [isGenerating, setIsGenerating] = useState(false);
  const [goal, setGoal] = useState('');
  const [equipment, setEquipment] = useState('');
  const [workoutResult, setWorkoutResult] = useState<WorkoutPlan | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [hasGenerated, setHasGenerated] = useState(false);

  // Feedback state
  const [isAdjusting, setIsAdjusting] = useState(false);
  const [feedback, setFeedback] = useState('');

  const handleGenerate = async (e?: React.FormEvent, isAdjustment: boolean = false) => {
    if (e) e.preventDefault();
    if (!goal) return;

    setIsGenerating(true);
    setError(null);
    if (!isAdjustment) {
      setHasGenerated(false);
    }

    try {

      const requestPayload = isAdjustment && workoutResult ? {
        goal: goal,
        availableEquipment: equipment || 'Bodyweight',
        useRag: true,
        previousWorkoutJson: JSON.stringify(workoutResult),
        userFeedback: feedback
      } : {
        goal: goal,
        availableEquipment: equipment || 'Bodyweight',
        useRag: true,
      };

      const response = await generateWorkout(requestPayload);
      setWorkoutResult(response);
      setHasGenerated(true);
      setIsAdjusting(false);
      setFeedback(''); // Clear feedback after successful adjustment
    } catch (err: any) {
      setError(err.message || 'Đã xảy ra lỗi khi tạo bài tập. Vui lòng thử lại.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleAccept = async () => {
    try {
      if (workoutResult) {
        await saveWorkout({
          prompt: goal,
          equipment: equipment || 'BodyWeight',
          workoutJson: JSON.stringify(workoutResult)
        });
      }
      navigate('/dashboard');
    } catch (err) {
      setError("Không thể lưu bài tập. Vui lòng thử lại");
    }
  };

  return (
    <div className="generator-page">
      <NavBar />

      <main className="generator-container animate-fade-in">
        <header className="generator-header">
          <Link to="/dashboard" className="back-link">
            <ArrowLeft size={16} /> Quay lại bảng điều khiển
          </Link>
          <h1 className="generator-title">
            <Sparkles className="title-icon" /> Trình tạo bài tập AI
          </h1>
          <p className="generator-subtitle">Nhập thông tin bên dưới để tạo giáo án tập luyện dựa trên khoa học.</p>
        </header>

        {error && (
          <div className="error-banner animate-slide-up">
            <AlertTriangle size={20} />
            <span>{error}</span>
            <button className="retry-btn" onClick={() => handleGenerate(undefined, isAdjusting)}>Thử lại</button>
          </div>
        )}

        <div className="generator-content">
          {/* Input Form */}
          <div className="glass-panel form-panel">
            <form onSubmit={(e) => handleGenerate(e, false)}>
              <div className="form-group">
                <label>Mục tiêu / Tình trạng hiện tại</label>
                <textarea
                  value={goal}
                  onChange={(e) => setGoal(e.target.value)}
                  placeholder="Tôi cần một buổi tập toàn thân nhanh trong 30 phút. Hôm nay chân của tôi hơi mỏi..."
                  className="glass-input textarea"
                  required
                />
              </div>

              <div className="form-group">
                <label>Thiết bị hiện có</label>
                <input
                  type="text"
                  value={equipment}
                  onChange={(e) => setEquipment(e.target.value)}
                  placeholder="Ví dụ: Bodyweight, Dumbbells, Bench"
                  className="glass-input"
                />
              </div>

              <button
                type="submit"
                className="btn-primary submit-btn"
                disabled={isGenerating || !goal}
              >
                {isGenerating && !isAdjusting ? <Loader2 className="spinner" size={20} /> : <Send size={20} />}
                {isGenerating && !isAdjusting ? 'Đang tạo giáo án...' : 'Tạo giáo án'}
              </button>
            </form>
          </div>

          {/* Output Panel */}
          <div className={`glass-panel output-panel ${hasGenerated || isGenerating ? 'active' : ''}`}>
            {!isGenerating && !hasGenerated ? (
              <div className="empty-state">
                <div className="brain-glow">
                  <Brain size={48} />
                </div>
                <h3>Đang chờ thông tin</h3>
                <p>Hãy cung cấp mục tiêu và thiết bị để bắt đầu.</p>
              </div>
            ) : isGenerating ? (
              <div className="skeleton-loader">
                <div className="skeleton title pulse"></div>
                <div className="skeleton-card pulse">
                  <div className="skeleton line short"></div>
                  <div className="skeleton line long"></div>
                  <div className="skeleton line medium"></div>
                </div>
                <div className="skeleton-card pulse" style={{ animationDelay: '0.2s' }}>
                  <div className="skeleton line short"></div>
                  <div className="skeleton line long"></div>
                  <div className="skeleton line medium"></div>
                </div>
              </div>
            ) : workoutResult ? (
              <div className="generated-result animate-slide-up">
                <h2 className="text-gradient">{workoutResult.workoutName || 'Giáo án đã tạo'}</h2>
                <p className="result-meta">Tối ưu cho: {equipment || 'Bodyweight'}</p>

                <div className="workout-card">
                  <div className="workout-header">
                    <h4>Các bài tập</h4>
                  </div>
                  <ul>
                    {workoutResult.exercises?.map((ex: any, idx: number) => (
                      <li key={idx}>
                        <strong>{ex.name}</strong> — {ex.sets} hiệp {ex.reps ? `x ${ex.reps}` : ''}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Feedback Mechanism */}
                <div className="feedback-section">
                  {!isAdjusting ? (
                    <div className="feedback-actions">
                      <button className="btn-primary accept-btn" onClick={handleAccept}>
                        <CheckCircle size={18} /> Chấp nhận và bắt đầu
                      </button>
                      <button className="btn-secondary reject-btn" onClick={() => setIsAdjusting(true)}>
                        <RefreshCcw size={18} /> Từ chối và điều chỉnh
                      </button>
                    </div>
                  ) : (
                    <div className="adjust-form animate-slide-up">
                      <label>Bạn muốn thay đổi điều gì?</label>
                      <input
                        type="text"
                        value={feedback}
                        onChange={(e) => setFeedback(e.target.value)}
                        placeholder="Ví dụ: Tăng độ khó, không squat, giảm số hiệp"
                        className="glass-input"
                        autoFocus
                      />
                      <div className="adjust-actions">
                        <button className="btn-primary" onClick={(e) => handleGenerate(e as any, true)} disabled={isGenerating || !feedback}>
                          {isGenerating ? <Loader2 className="spinner" size={16} /> : <Sparkles size={16} />} Cập nhật giáo án
                        </button>
                        <button className="btn-secondary" onClick={() => setIsAdjusting(false)} disabled={isGenerating}>
                          Hủy
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </main>
    </div>
  );
}
