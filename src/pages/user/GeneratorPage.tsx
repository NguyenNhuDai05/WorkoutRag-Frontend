import React, { useState, useEffect } from 'react';
import { Send, Loader2, Sparkles, Brain, ArrowLeft, CheckCircle, RefreshCcw, AlertTriangle, UserRound } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import NavBar from '../../components/NavBar';
import { generateWorkout, saveWorkout, type WorkoutPlan } from '../../api/workoutApi';
import { getApiErrorMessage } from '../../api/client';
import './GeneratorPage.css';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import EquipmentMultiSelect from '../../components/EquipmentMultiSelect';

const equipmentSuggestions = [
  'Bodyweight',
  'Dumbbells',
  'Barbell',
  'Kettlebell',
  'Resistance Band',
  'Pull-up Bar',
  'Bench',
  'Cable Machine',
  'Smith Machine',
  'Squat Rack',
  'Medicine Ball',
  'Box',
  'TRX',
  'Treadmill',
  'Stationary Bike',
  'Jump Rope',
  'Foam Roller',
  'Yoga Mat',
];

const getSavedDraft = (): { goal: string; equipment: string } => {
  try {
    const draft = localStorage.getItem('workout_generator_draft');
    if (draft) {
      const value = JSON.parse(draft) as { goal?: string; equipment?: string };
      return { goal: value.goal ?? '', equipment: value.equipment ?? '' };
    }
  } catch {
    // Ignore an invalid local draft.
  }
  return { goal: '', equipment: '' };
};

export default function GeneratorPage() {
  const navigate = useNavigate();
  const { text } = useLanguage();
  const { hasCompletedOnboarding, isCheckingOnboarding } = useAuth();
  const [isGenerating, setIsGenerating] = useState(false);
  const [savedDraft] = useState(getSavedDraft);
  const [goal, setGoal] = useState(savedDraft.goal);
  const [selectedEquipment, setSelectedEquipment] = useState<string[]>(
    () => savedDraft.equipment.split(',').map(item => item.trim()).filter(Boolean),
  );
  const equipment = selectedEquipment.join(', ');
  const [workoutResult, setWorkoutResult] = useState<WorkoutPlan | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [hasGenerated, setHasGenerated] = useState(false);

  // Feedback state
  const [isAdjusting, setIsAdjusting] = useState(false);
  const [feedback, setFeedback] = useState('');
  useEffect(() => { localStorage.setItem('workout_generator_draft', JSON.stringify({ goal, equipment })); }, [goal, equipment]);

  const handleGenerate = async (e?: React.FormEvent, isAdjustment: boolean = false) => {
    if (e) e.preventDefault();
    if (!hasCompletedOnboarding) return;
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
      localStorage.removeItem('workout_generator_draft');
      setHasGenerated(true);
      setIsAdjusting(false);
      setFeedback(''); // Clear feedback after successful adjustment
    } catch (error: unknown) {
      setError(getApiErrorMessage(error, text('Đã xảy ra lỗi khi tạo bài tập. Vui lòng thử lại.', 'An error occurred while generating the workout. Please try again.')));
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
    } catch {
      setError(text('Không thể lưu bài tập. Vui lòng thử lại', 'Failed to save the workout. Please try again'));
    }
  };

  return (
    <div className="generator-page">
      <NavBar />

      {!isCheckingOnboarding && !hasCompletedOnboarding && (
        <div className="profile-required-overlay" role="dialog" aria-modal="true" aria-labelledby="profile-required-title">
          <div className="profile-required-modal glass-panel animate-slide-up">
            <div className="profile-required-icon">
              <UserRound size={32} />
            </div>
            <h2 id="profile-required-title">
              {text('Vui lòng hoàn thiện hồ sơ vận động viên', 'Complete your athlete profile')}
            </h2>
            <p>
              {text(
                'Bạn cần điền đầy đủ thông tin hồ sơ và hoàn thành đánh giá thể lực trước khi có thể tạo workout.',
                'You need to complete your profile and fitness assessment before generating a workout.'
              )}
            </p>
            <div className="profile-required-actions">
              <button className="btn-primary" onClick={() => navigate('/profile')}>
                <UserRound size={18} />
                {text('Điền thông tin hồ sơ', 'Complete profile')}
              </button>
              <button className="btn-secondary" onClick={() => navigate('/dashboard')}>
                {text('Quay lại', 'Go back')}
              </button>
            </div>
          </div>
        </div>
      )}

      <main className="generator-container animate-fade-in">
        <header className="generator-header">
          <Link to="/dashboard" className="back-link">
            <ArrowLeft size={16} /> {text('Quay lại bảng điều khiển', 'Back to dashboard')}
          </Link>
          <h1 className="generator-title">
            <Sparkles className="title-icon" /> {text('Trình tạo bài tập AI', 'AI workout generator')}
          </h1>
          <p className="generator-subtitle">{text('Nhập thông tin bên dưới để tạo giáo án tập luyện dựa trên khoa học.', 'Enter the information below to generate a science-backed training protocol.')}</p>
        </header>

        {error && (
          <div className="error-banner animate-slide-up">
            <AlertTriangle size={20} />
            <span>{error}</span>
            <button className="retry-btn" onClick={() => handleGenerate(undefined, isAdjusting)}>{text('Thử lại', 'Retry')}</button>
          </div>
        )}

        <div className="generator-content">
          {/* Input Form */}
          <div className="glass-panel form-panel">
            <form onSubmit={(e) => handleGenerate(e, false)}>
              <div className="form-group">
                <label>{text('Mục tiêu / Tình trạng hiện tại', 'Current goal / status')}</label>
                <textarea
                  value={goal}
                  onChange={(e) => setGoal(e.target.value)}
                  placeholder={text('Tôi cần một buổi tập toàn thân nhanh trong 30 phút. Hôm nay chân của tôi hơi mỏi...', 'I need a quick 30-minute full-body workout. My legs feel tired today...')}
                  className="glass-input textarea"
                  required
                />
              </div>

              <div className="form-group">
                <label>{text('Thiết bị hiện có', 'Available equipment')}</label>
                <EquipmentMultiSelect
                  value={selectedEquipment}
                  onChange={setSelectedEquipment}
                  suggestions={equipmentSuggestions}
                  placeholder={text('Gõ tên thiết bị và nhấn Enter', 'Type equipment and press Enter')}
                />
                <small className="equipment-field-help">
                  {text('Có thể chọn nhiều thiết bị. Nhấn Enter để thêm, Backspace hoặc × để xóa.', 'Select multiple items. Press Enter to add, Backspace or × to remove.')}
                </small>
              </div>

              <button
                type="submit"
                className="btn-primary submit-btn"
                disabled={isGenerating || !goal}
              >
                {isGenerating && !isAdjusting ? <Loader2 className="spinner" size={20} /> : <Send size={20} />}
                {isGenerating && !isAdjusting ? text('Đang tạo giáo án...', 'Generating protocol...') : text('Tạo giáo án', 'Generate protocol')}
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
                <h3>{text('Đang chờ thông tin', 'Awaiting information')}</h3>
                <p>{text('Hãy cung cấp mục tiêu và thiết bị để bắt đầu.', 'Provide your goal and equipment to begin.')}</p>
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
                <h2 className="text-gradient">{workoutResult.workoutName || text('Giáo án đã tạo', 'Generated protocol')}</h2>
                <p className="result-meta">{text('Tối ưu cho', 'Optimized for')}: {equipment || 'Bodyweight'}</p>

                <div className="workout-card">
                  <div className="workout-header">
                    <h4>{text('Các bài tập', 'Exercises')}</h4>
                  </div>
                  <ul>
                    {workoutResult.exercises?.map((ex, idx) => (
                      <li key={idx}>
                        <div className="generated-exercise-heading">
                          <strong>{ex.name}</strong>
                        </div>
                        <small>
                          {ex.sets} {text('hiệp', 'sets')} {ex.reps ? `× ${ex.reps}` : ''}
                          {ex.rest ? ` · ${text('Nghỉ', 'Rest')} ${ex.rest}` : ''}
                        </small>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Feedback Mechanism */}
                <div className="feedback-section">
                  {!isAdjusting ? (
                    <div className="feedback-actions">
                      <button className="btn-primary accept-btn" onClick={handleAccept}>
                        <CheckCircle size={18} /> {text('Chấp nhận và bắt đầu', 'Accept and start')}
                      </button>
                      <button className="btn-secondary reject-btn" onClick={() => setIsAdjusting(true)}>
                        <RefreshCcw size={18} /> {text('Từ chối và điều chỉnh', 'Reject and adjust')}
                      </button>
                    </div>
                  ) : (
                    <div className="adjust-form animate-slide-up">
                      <label>{text('Bạn muốn thay đổi điều gì?', 'What would you like to change?')}</label>
                      <input
                        type="text"
                        value={feedback}
                        onChange={(e) => setFeedback(e.target.value)}
                        placeholder={text('Ví dụ: Tăng độ khó, không squat, giảm số hiệp', 'e.g. Make it harder, no squats, fewer sets')}
                        className="glass-input"
                        autoFocus
                      />
                      <div className="adjust-actions">
                        <button className="btn-primary" onClick={() => handleGenerate(undefined, true)} disabled={isGenerating || !feedback}>
                          {isGenerating ? <Loader2 className="spinner" size={16} /> : <Sparkles size={16} />} {text('Cập nhật giáo án', 'Update protocol')}
                        </button>
                        <button className="btn-secondary" onClick={() => setIsAdjusting(false)} disabled={isGenerating}>
                          {text('Hủy', 'Cancel')}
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
