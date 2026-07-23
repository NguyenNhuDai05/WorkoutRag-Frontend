import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { onboardingApi } from '../../api/onboardingApi';
import { userApi } from '../../api/userApi';
import { getApiErrorMessage } from '../../api/client';
import type { FitnessAssessmentResult, LifestyleRequest } from '../../api/types';
import { Activity, ArrowRight, ArrowLeft, Loader2, CheckCircle2, Pencil, RefreshCw, Save, UserRound } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import './OnboardingPage.css';
import { useLanguage } from '../../context/LanguageContext';
import ModernSelect from '../../components/ModernSelect';

type BenchmarkFormState = {
  pushUpsMax: number;
  pullUpsMax: number;
  broadJumpCm: number | '';
  plankHoldSeconds: number;
  squatReps: number;
  oneKmRunTimeSeconds: number | '';
  canDeepSquat: boolean | null;
  canTouchToes: boolean | null;
  canPerformWallSlide: boolean | null;
  canReachHandsBehindBack: boolean | null;
  averageSleepHours: number | '';
  stressLevel: number | '';
};

const emptyBenchmark: BenchmarkFormState = {
  pushUpsMax: 20,
  pullUpsMax: 5,
  broadJumpCm: '',
  plankHoldSeconds: 60,
  squatReps: 30,
  oneKmRunTimeSeconds: '',
  canDeepSquat: null,
  canTouchToes: null,
  canPerformWallSlide: null,
  canReachHandsBehindBack: null,
  averageSleepHours: '',
  stressLevel: '',
};

const getBenchmarkStorageKey = (username: string | null) =>
  `workoutrag_benchmark_${username ?? 'current-user'}`;

const loadSavedBenchmark = (username: string | null): BenchmarkFormState => {
  try {
    const saved = localStorage.getItem(getBenchmarkStorageKey(username));
    if (saved) {
      return { ...emptyBenchmark, ...JSON.parse(saved) as Partial<BenchmarkFormState> };
    }
  } catch {
    // Ignore invalid locally stored assessment data.
  }
  return { ...emptyBenchmark };
};

export default function OnboardingPage() {
  const navigate = useNavigate();
  const { text } = useLanguage();
  const { username, setHasCompletedOnboarding } = useAuth();
  const [step, setStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [currentAthleticLevel, setCurrentAthleticLevel] = useState<string | null>(null);
  const [assessmentResult, setAssessmentResult] = useState<FitnessAssessmentResult | null>(null);
  const [calculatedBenchmark, setCalculatedBenchmark] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [profileSaved, setProfileSaved] = useState(false);

  // --- PROFILE STATE (stored in DB) ---
  const [profile, setProfile] = useState({
    age: null as number | null,
    weightKg: null as number | null,
    heightCm: null as number | null,
    gender: null as string | null,
  });
  const profileComplete =
    profile.age !== null &&
    profile.weightKg !== null &&
    profile.heightCm !== null &&
    Boolean(profile.gender);

  // --- BENCHMARK STATE (used only for calculation) ---
  const [benchmark, setBenchmark] = useState<BenchmarkFormState>(() => loadSavedBenchmark(username));

  // --- LIFESTYLE STATE ---
  const [lifestyle, setLifestyle] = useState<LifestyleRequest>({
    occupation: 'DeskWorker',
    movement: { sittingHoursPerDay: 8, standingHoursPerDay: 1, physicalLaborHoursPerDay: 0 },
    stressors: { oneSidedLoadCarrying: false, repetitiveBending: false, repetitiveLifting: false, overheadWork: false, frequentStairClimbing: false },
    recovery: { averageSleepHours: 7, feelsFatiguedAfterWork: true, stressLevel: 6 },
    habits: { dailyStepCount: 4000, takesMovementBreaks: false, waterIntakeLiters: 1.5, screenTimeHours: 10 },
    pain: { lowerBackPain: false, neckPain: true, shoulderPain: false, kneePain: false, anklePain: false }
  });

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const data = await userApi.getProfile();
        if (data) {
          setProfile({
            age: data.age,
            weightKg: data.weightKg,
            heightCm: data.heightCm,
            gender: data.gender,
          });
          setCurrentAthleticLevel(data.athleticLevel ?? null);

          const lp = data.lifestyleProfile;
          if (lp) {
            setLifestyle(prev => ({
              ...prev,
              occupation: lp.occupation ?? prev.occupation,
              movement: { ...prev.movement, ...lp.movement },
              stressors: { ...prev.stressors, ...lp.stressors },
              recovery: { ...prev.recovery, ...lp.recovery },
              habits: { ...prev.habits, ...lp.habits },
              pain: { ...prev.pain, ...lp.pain },
            }));
          }
        }
      } catch {
        // Silently ignore — user might not have a profile yet
      }
    };
    loadProfile();
  }, []);

  useEffect(() => {
    localStorage.setItem(getBenchmarkStorageKey(username), JSON.stringify(benchmark));
  }, [benchmark, username]);

  // Save basic profile fields (age, weight, height) to DB
  const handleSaveProfile = async () => {
    setIsSavingProfile(true);
    setError(null);
    try {
      await userApi.updateProfile({
        age: profile.age!,
        weightKg: profile.weightKg!,
        heightCm: profile.heightCm!,
        gender: profile.gender!,
      });
      setProfileSaved(true);
      setTimeout(() => setProfileSaved(false), 2500);
    } catch (error: unknown) {
      setError(getApiErrorMessage(error, 'Không thể lưu hồ sơ'));
    } finally {
      setIsSavingProfile(false);
    }
  };

  // Submit all benchmark fields to recalculate athletic level
  const handleBenchmarkSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profileComplete) {
      setError('Vui lòng hoàn thiện hồ sơ vận động viên trước khi thực hiện đánh giá.');
      return;
    }
    const mobilityAnswers = [
      benchmark.canDeepSquat,
      benchmark.canTouchToes,
      benchmark.canPerformWallSlide,
      benchmark.canReachHandsBehindBack,
    ];
    if (
      benchmark.broadJumpCm === '' ||
      benchmark.oneKmRunTimeSeconds === '' ||
      benchmark.averageSleepHours === '' ||
      benchmark.stressLevel === '' ||
      mobilityAnswers.some(answer => answer === null)
    ) {
      setError('Vui lòng nhập đầy đủ tất cả chỉ số đánh giá thể lực.');
      return;
    }
    setIsSubmitting(true);
    setError(null);
    try {
      // Merge profile fields with benchmark for the calculation request
      const result = await onboardingApi.submitBenchmark({
        ...benchmark,
        broadJumpCm: Number(benchmark.broadJumpCm),
        oneKmRunTimeSeconds: Number(benchmark.oneKmRunTimeSeconds),
        averageSleepHours: Number(benchmark.averageSleepHours),
        stressLevel: Number(benchmark.stressLevel),
        canDeepSquat: benchmark.canDeepSquat === true,
        canTouchToes: benchmark.canTouchToes === true,
        canPerformWallSlide: benchmark.canPerformWallSlide === true,
        canReachHandsBehindBack: benchmark.canReachHandsBehindBack === true,
        age: profile.age!,
        weightKg: profile.weightKg!,
        heightCm: profile.heightCm!,
        gender: profile.gender!,
      });
      setCurrentAthleticLevel(result.assessment?.level ?? currentAthleticLevel);
      setAssessmentResult(result.assessment);
      setCalculatedBenchmark(JSON.stringify(benchmark));
    } catch (error: unknown) {
      setError(getApiErrorMessage(error, 'Không thể gửi kết quả đánh giá'));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLifestyleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);
    try {
      await onboardingApi.submitLifestyle({ ...lifestyle });
      setHasCompletedOnboarding(true);
      navigate('/dashboard');
    } catch (error: unknown) {
      const errorMsg = getApiErrorMessage(error, 'Không thể gửi thông tin lối sống');
      if (
        errorMsg.toLowerCase().includes('unique constraint') ||
        errorMsg.toLowerCase().includes('duplicate key') ||
        errorMsg.toLowerCase().includes('ix_userlifestyleprofile_userid')
      ) {
        setHasCompletedOnboarding(true);
        navigate('/dashboard');
      } else {
        setError(errorMsg);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const assessmentIsCurrent =
    assessmentResult !== null &&
    calculatedBenchmark === JSON.stringify(benchmark);

  return (
    <div className="onboarding-page">
      <div className="orb orb-1"></div>
      <div className="orb orb-2"></div>

      <div className="onboarding-container animate-fade-in">
        <div className="onboarding-header text-center">
          <Activity className="brand-icon mx-auto mb-2" size={32} color="#10b981" />
          <h1 className="text-gradient">{text('Hồ sơ vận động viên', 'Athlete profile')}</h1>
          <p className="text-secondary">{text('Bước', 'Step')} {step}/2: {step === 1 ? text('Thể trạng nền tảng', 'Physical baseline') : text('Cơ sinh học và lối sống', 'Biomechanics and lifestyle')}</p>
        </div>

        <div className="onboarding-card glass-panel">
          {error && <div className="error-banner">{error}</div>}

          {step === 1 ? (
            <div className="onboarding-form">

              {/* ── SECTION 1: User Profile ── */}
              <section className={`profile-summary ${profileComplete ? '' : 'profile-summary-incomplete'}`}>
                <div className="profile-summary-heading">
                  <div className="profile-summary-title">
                    <UserRound size={22} />
                    <div>
                      <h3>{text('Thông tin từ hồ sơ vận động viên', 'Athlete profile information')}</h3>
                      <p>{text('Tuổi và giới tính được dùng để tính điểm phù hợp.', 'Age and gender are used to calculate an appropriate score.')}</p>
                    </div>
                  </div>
                  <button type="button" className="btn-secondary profile-edit-button" onClick={() => navigate('/profile')}>
                    <Pencil size={15} />
                    {text('Chỉnh sửa hồ sơ', 'Edit profile')}
                  </button>
                </div>
                {profileComplete ? (
                  <div className="profile-summary-values">
                    <span><small>{text('Tuổi', 'Age')}</small><strong>{profile.age}</strong></span>
                    <span><small>{text('Giới tính', 'Gender')}</small><strong>{profile.gender === 'Female' ? text('Nữ', 'Female') : text('Nam', 'Male')}</strong></span>
                    <span><small>{text('Cân nặng', 'Weight')}</small><strong>{profile.weightKg} kg</strong></span>
                    <span><small>{text('Chiều cao', 'Height')}</small><strong>{profile.heightCm} cm</strong></span>
                  </div>
                ) : (
                  <p className="profile-incomplete-message">{text('Hồ sơ chưa đầy đủ. Vui lòng cập nhật hồ sơ trước khi làm bài đánh giá.', 'Your profile is incomplete. Complete it before taking the assessment.')}</p>
                )}
              </section>

              <div className="legacy-profile-form" style={{ marginBottom: '2rem', paddingBottom: '2rem', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                  <h3 style={{ margin: 0 }}>{text('Hồ sơ của bạn', 'Your profile')}</h3>
                  <button
                    type="button"
                    onClick={handleSaveProfile}
                    disabled={isSavingProfile}
                    className="btn-secondary"
                    style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.85rem', padding: '6px 14px' }}
                  >
                    {isSavingProfile
                      ? <Loader2 size={14} className="spinner" />
                      : profileSaved
                        ? <CheckCircle2 size={14} color="#10b981" />
                        : <Save size={14} />
                    }
                    {profileSaved ? text('Đã lưu!', 'Saved!') : text('Lưu hồ sơ', 'Save profile')}
                  </button>
                </div>

                <div className="grid-2">
                  <div className="form-group">
                    <label>{text('Tuổi', 'Age')}</label>
                    <input type="number" value={profile.age ?? ''} onChange={e => setProfile({ ...profile, age: parseInt(e.target.value) })} className="glass-input" />
                  </div>
                  <div className="form-group">
                    <label>{text('Giới tính', 'Gender')}</label>
                    <ModernSelect value={profile.gender ?? ''} onChange={e => setProfile({ ...profile, gender: e.target.value })}>
                      <option value="Male">{text('Nam', 'Male')}</option>
                      <option value="Female">{text('Nữ', 'Female')}</option>
                    </ModernSelect>
                  </div>
                  <div className="form-group">
                    <label>{text('Cân nặng (kg)', 'Weight (kg)')}</label>
                    <input type="number" value={profile.weightKg ?? ''} onChange={e => setProfile({ ...profile, weightKg: parseFloat(e.target.value) })} className="glass-input" />
                  </div>
                  <div className="form-group">
                    <label>{text('Chiều cao (cm)', 'Height (cm)')}</label>
                    <input type="number" value={profile.heightCm ?? ''} onChange={e => setProfile({ ...profile, heightCm: parseFloat(e.target.value) })} className="glass-input" />
                  </div>
                </div>
              </div>

              {/* ── SECTION 2: Athletic Level Calculator ── */}
              <form onSubmit={handleBenchmarkSubmit}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                  <h3 style={{ margin: 0 }}>{text('Đánh giá trình độ thể lực', 'Athletic level assessment')}</h3>
                  {currentAthleticLevel && (
                    <div style={{
                      display: 'flex', alignItems: 'center', gap: '8px',
                      padding: '4px 12px', borderRadius: '20px',
                      background: 'rgba(16, 185, 129, 0.15)',
                      border: '1px solid rgba(16, 185, 129, 0.4)',
                    }}>
                      <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>{text('Hiện tại:', 'Current:')}</span>
                      <span style={{ fontWeight: 700, color: '#10b981', fontSize: '0.9rem' }}>{currentAthleticLevel}</span>
                    </div>
                  )}
                </div>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '1rem' }}>
                  {text('Nhập các chỉ số thành tích để tính toán hoặc cập nhật trình độ thể lực của bạn.', 'Enter your performance metrics to calculate or update your athletic level.')}
                </p>

                <div className="grid-2">
                  <div className="form-group">
                    <label>{text('Chống đẩy tối đa', 'Maximum push-ups')}</label>
                    <input type="number" value={benchmark.pushUpsMax} onChange={e => setBenchmark({ ...benchmark, pushUpsMax: parseInt(e.target.value) })} className="glass-input" required />
                  </div>
                  <div className="form-group">
                    <label>{text('Kéo xà tối đa', 'Maximum pull-ups')}</label>
                    <input type="number" value={benchmark.pullUpsMax} onChange={e => setBenchmark({ ...benchmark, pullUpsMax: parseInt(e.target.value) })} className="glass-input" required />
                  </div>
                  <div className="form-group">
                    <label>{text('Thời gian plank (giây)', 'Plank hold (seconds)')}</label>
                    <input type="number" value={benchmark.plankHoldSeconds} onChange={e => setBenchmark({ ...benchmark, plankHoldSeconds: parseInt(e.target.value) })} className="glass-input" required />
                  </div>
                  <div className="form-group">
                    <label>{text('Số lần squat', 'Squat reps')}</label>
                    <input type="number" value={benchmark.squatReps} onChange={e => setBenchmark({ ...benchmark, squatReps: parseInt(e.target.value) })} className="glass-input" required />
                  </div>
                  <div className="form-group">
                    <label>{text('Bật xa tại chỗ (cm)', 'Standing broad jump (cm)')}</label>
                    <input type="number" min="0" value={benchmark.broadJumpCm} onChange={e => setBenchmark({ ...benchmark, broadJumpCm: e.target.value === '' ? '' : Number(e.target.value) })} className="glass-input" placeholder={text('Nhập khoảng cách bật xa', 'Enter jump distance')} required />
                  </div>
                  <div className="form-group">
                    <label>{text('Thời gian chạy 1 km (giây)', '1 km run time (seconds)')}</label>
                    <input type="number" min="1" value={benchmark.oneKmRunTimeSeconds} onChange={e => setBenchmark({ ...benchmark, oneKmRunTimeSeconds: e.target.value === '' ? '' : Number(e.target.value) })} className="glass-input" placeholder={text('Ví dụ: 360 = 6 phút', 'Example: 360 = 6 minutes')} required />
                  </div>
                  <div className="form-group">
                    <label>{text('Số giờ ngủ trung bình mỗi đêm', 'Average sleep hours per night')}</label>
                    <input type="number" min="0" max="24" step="0.5" value={benchmark.averageSleepHours} onChange={e => setBenchmark({ ...benchmark, averageSleepHours: e.target.value === '' ? '' : Number(e.target.value) })} className="glass-input" placeholder={text('Nhập số giờ ngủ', 'Enter sleep hours')} required />
                  </div>
                  <div className="form-group">
                    <label>{text('Mức độ căng thẳng (1–10)', 'Stress level (1–10)')}</label>
                    <input type="number" min="1" max="10" value={benchmark.stressLevel} onChange={e => setBenchmark({ ...benchmark, stressLevel: e.target.value === '' ? '' : Number(e.target.value) })} className="glass-input" placeholder={text('1 = rất thấp, 10 = rất cao', '1 = very low, 10 = very high')} required />
                  </div>
                </div>

                <h3>{text('Kiểm tra độ linh hoạt', 'Mobility assessment')}</h3>
                <p className="assessment-help">{text('Chọn Đạt hoặc Không đạt cho từng động tác.', 'Choose Pass or Not passed for each movement.')}</p>
                <div className="mobility-assessment">
                  {([
                    ['canDeepSquat', 'Deep squat', 'Deep squat'],
                    ['canTouchToes', 'Chạm ngón chân', 'Touch toes'],
                    ['canPerformWallSlide', 'Wall slide', 'Wall slide'],
                    ['canReachHandsBehindBack', 'Chạm hai tay sau lưng', 'Reach hands behind back'],
                  ] as const).map(([field, viLabel, enLabel]) => (
                    <fieldset className="mobility-question" key={field}>
                      <legend>{text(viLabel, enLabel)}</legend>
                      <label><input type="radio" name={field} checked={benchmark[field] === true} onChange={() => setBenchmark({ ...benchmark, [field]: true })} required />{text('Đạt', 'Pass')}</label>
                      <label><input type="radio" name={field} checked={benchmark[field] === false} onChange={() => setBenchmark({ ...benchmark, [field]: false })} required />{text('Không đạt', 'Not passed')}</label>
                    </fieldset>
                  ))}
                </div>

                {assessmentResult && (
                  <section className="assessment-result animate-slide-up" aria-live="polite">
                    <div className="assessment-result-main">
                      <span>
                        <small>{text('Kết quả đánh giá', 'Assessment result')}</small>
                        <strong>{assessmentResult.level}</strong>
                      </span>
                      <b>{assessmentResult.totalScore}<small>/100</small></b>
                    </div>
                    <div className="assessment-score-grid">
                      {[
                        [text('Sức mạnh', 'Strength'), assessmentResult.strengthScore],
                        [text('Bùng nổ', 'Power'), assessmentResult.powerScore],
                        [text('Sức bền', 'Endurance'), assessmentResult.enduranceScore],
                        [text('Linh hoạt', 'Mobility'), assessmentResult.mobilityScore],
                        [text('Phục hồi', 'Recovery'), assessmentResult.recoveryScore],
                      ].map(([label, score]) => (
                        <span key={String(label)}>
                          <small>{label}</small>
                          <strong>{score}</strong>
                        </span>
                      ))}
                    </div>
                    {!assessmentIsCurrent && (
                      <p className="assessment-stale-message">
                        {text('Bạn đã thay đổi dữ liệu. Hãy tính lại để cập nhật kết quả.', 'Your data changed. Recalculate to update the result.')}
                      </p>
                    )}
                  </section>
                )}

                <div className="assessment-actions mt-4">
                  <button type="submit" className="btn-secondary" disabled={isSubmitting}>
                    {isSubmitting ? <Loader2 className="spinner" /> : <RefreshCw size={16} />}
                    {text('Tính toán', 'Calculate')}
                  </button>
                  <button
                    type="button"
                    className="btn-primary"
                    disabled={!assessmentIsCurrent || isSubmitting}
                    onClick={() => setStep(2)}
                  >
                    {text('Tiếp tục', 'Continue')} <ArrowRight size={18} />
                  </button>
                </div>
              </form>

            </div>
          ) : (
            <form onSubmit={handleLifestyleSubmit} className="onboarding-form animate-slide-up">
              <h3>{text('Vận động hằng ngày và nghề nghiệp', 'Daily movement and occupation')}</h3>

              <div className="form-group mb-4">
                <label>{text('Nghề nghiệp chính', 'Primary occupation')}</label>
                <ModernSelect value={lifestyle.occupation} onChange={e => setLifestyle({ ...lifestyle, occupation: e.target.value })}>
                  <option value="DeskWorker">{text('Nhân viên văn phòng', 'Desk worker')}</option>
                  <option value="DeliveryDriver">{text('Tài xế giao hàng', 'Delivery driver')}</option>
                  <option value="ConstructionWorker">{text('Công nhân xây dựng', 'Construction worker')}</option>
                  <option value="FactoryWorker">{text('Công nhân nhà máy', 'Factory worker')}</option>
                  <option value="RetailWorker">{text('Nhân viên bán lẻ', 'Retail worker')}</option>
                  <option value="HealthcareWorker">{text('Nhân viên y tế', 'Healthcare worker')}</option>
                  <option value="Student">{text('Học sinh / Sinh viên', 'Student')}</option>
                  <option value="Other">{text('Khác', 'Other')}</option>
                </ModernSelect>
              </div>

              <div className="grid-2">
                <div className="form-group">
                  <label>{text('Số giờ ngồi mỗi ngày', 'Sitting hours per day')}</label>
                  <input type="number" value={lifestyle.movement.sittingHoursPerDay} onChange={e => setLifestyle({ ...lifestyle, movement: { ...lifestyle.movement, sittingHoursPerDay: parseInt(e.target.value) } })} className="glass-input" required />
                </div>
                <div className="form-group">
                  <label>{text('Số bước chân mỗi ngày', 'Daily step count')}</label>
                  <input type="number" value={lifestyle.habits.dailyStepCount} onChange={e => setLifestyle({ ...lifestyle, habits: { ...lifestyle.habits, dailyStepCount: parseInt(e.target.value) } })} className="glass-input" required />
                </div>
              </div>

              <h3>{text('Đau nhức và hạn chế vận động', 'Pain and limitations')}</h3>
              <div className="checkbox-grid">
                <label className="checkbox-label">
                  <input type="checkbox" checked={lifestyle.pain.lowerBackPain} onChange={e => setLifestyle({ ...lifestyle, pain: { ...lifestyle.pain, lowerBackPain: e.target.checked } })} />
                  {text('Đau lưng dưới', 'Lower back pain')}
                </label>
                <label className="checkbox-label">
                  <input type="checkbox" checked={lifestyle.pain.neckPain} onChange={e => setLifestyle({ ...lifestyle, pain: { ...lifestyle.pain, neckPain: e.target.checked } })} />
                  {text('Đau cổ', 'Neck pain')}
                </label>
                <label className="checkbox-label">
                  <input type="checkbox" checked={lifestyle.pain.shoulderPain} onChange={e => setLifestyle({ ...lifestyle, pain: { ...lifestyle.pain, shoulderPain: e.target.checked } })} />
                  {text('Đau vai', 'Shoulder pain')}
                </label>
                <label className="checkbox-label">
                  <input type="checkbox" checked={lifestyle.pain.kneePain} onChange={e => setLifestyle({ ...lifestyle, pain: { ...lifestyle.pain, kneePain: e.target.checked } })} />
                  {text('Đau đầu gối', 'Knee pain')}
                </label>
              </div>

              <div className="form-actions mt-4 flex gap-4">
                <button type="button" className="btn-secondary flex-1" onClick={() => setStep(1)} disabled={isSubmitting}>
                  <ArrowLeft size={18} /> {text('Quay lại', 'Back')}
                </button>
                <button type="submit" className="btn-primary flex-2" disabled={isSubmitting}>
                  {isSubmitting ? <Loader2 className="spinner" /> : text('Hoàn tất hồ sơ', 'Complete profile')} <CheckCircle2 size={18} />
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
