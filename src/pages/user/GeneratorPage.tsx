import type { FormEvent } from 'react';
import { Send, Loader2, Sparkles, Brain, ArrowLeft, CheckCircle, RefreshCcw, AlertTriangle, UserRound } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import NavBar from '@/components/NavBar';
import './GeneratorPage.css';
import { useLanguage } from '@/context/LanguageContext';
import { useAuth } from '@/context/AuthContext';
import EquipmentMultiSelect from '@/components/EquipmentMultiSelect';
import { EQUIPMENT_SUGGESTIONS } from '@/features/workout/workout-generator/config/equipmentSuggestions';
import { useWorkoutGenerator } from '@/features/workout/workout-generator/hooks/useWorkoutGenerator';

export default function GeneratorPage() {
  const navigate = useNavigate();
  const { text } = useLanguage();
  const { hasCompletedOnboarding, isCheckingOnboarding } = useAuth();
  const generator = useWorkoutGenerator(
    {
      generateError: text(
        'Đã xảy ra lỗi khi tạo bài tập. Vui lòng thử lại.',
        'An error occurred while generating the workout. Please try again.',
      ),
      saveError: text(
        'Không thể lưu bài tập. Vui lòng thử lại.',
        'Failed to save the workout. Please try again.',
      ),
    },
    () => navigate('/dashboard'),
  );
  const {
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
  } = generator;

  const handleGenerate = (event?: FormEvent, isAdjustment = false) => {
    event?.preventDefault();
    if (!hasCompletedOnboarding) return;
    void generator.generate(isAdjustment);
  };

  const handleAccept = () => void generator.accept();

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
                  suggestions={[...EQUIPMENT_SUGGESTIONS]}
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
                      <button className="btn-primary accept-btn" onClick={handleAccept} disabled={isSaving}>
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
