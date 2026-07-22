import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { onboardingApi } from '../api/onboardingApi';
import { userApi } from '../api/userApi';
import { Activity, ArrowRight, ArrowLeft, Loader2, CheckCircle2, Save, RefreshCw } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import './OnboardingPage.css';
import { useLanguage } from '../context/LanguageContext';

export default function OnboardingPage() {
  const navigate = useNavigate();
  const { text } = useLanguage();
  const { setHasCompletedOnboarding } = useAuth();
  const [step, setStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [currentAthleticLevel, setCurrentAthleticLevel] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [profileSaved, setProfileSaved] = useState(false);

  // --- PROFILE STATE (stored in DB) ---
  const [profile, setProfile] = useState({
    age: 30,
    weightKg: 75,
    heightCm: 175,
    gender: 'Male',
  });

  // --- BENCHMARK STATE (used only for calculation) ---
  const [benchmark, setBenchmark] = useState({
    pushUpsMax: 20,
    pullUpsMax: 5,
    broadJumpCm: 150,
    plankHoldSeconds: 60,
    squatReps: 30,
    oneKmRunTimeSeconds: 360,
    canDeepSquat: true,
    canTouchToes: false,
    canPerformWallSlide: true,
    canReachHandsBehindBack: false,
    averageSleepHours: 7,
    stressLevel: 5
  });

  // --- LIFESTYLE STATE ---
  const [lifestyle, setLifestyle] = useState({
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
          setProfile(prev => ({
            ...prev,
            age: data.age ?? prev.age,
            weightKg: data.weightKg ?? prev.weightKg,
            heightCm: data.heightCm ?? prev.heightCm,
            gender: data.gender ?? prev.gender,
          }));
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

  const getErrorMessage = (err: any, fallback: string): string => {
    const data = err.response?.data;
    if (!data) return err.message || fallback;
    if (typeof data === 'string') return data;
    if (data.message) return data.message;
    if (data.title) {
      if (data.errors) {
        const msgs = Object.values(data.errors).flat().join(' | ');
        return `${data.title} - ${msgs}`;
      }
      return data.title;
    }
    try { return JSON.stringify(data); } catch { return fallback; }
  };

  // Save basic profile fields (age, weight, height) to DB
  const handleSaveProfile = async () => {
    setIsSavingProfile(true);
    setError(null);
    try {
      await userApi.updateProfile({
        age: profile.age,
        weightKg: profile.weightKg,
        heightCm: profile.heightCm,
        gender: profile.gender,
      });
      setProfileSaved(true);
      setTimeout(() => setProfileSaved(false), 2500);
    } catch (err: any) {
      setError(getErrorMessage(err, 'Không thể lưu hồ sơ'));
    } finally {
      setIsSavingProfile(false);
    }
  };

  // Submit all benchmark fields to recalculate athletic level
  const handleBenchmarkSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);
    try {
      // Merge profile fields with benchmark for the calculation request
      const result = await onboardingApi.submitBenchmark({
        ...benchmark,
        age: profile.age,
        weightKg: profile.weightKg,
        heightCm: profile.heightCm,
        gender: profile.gender,
      });
      setCurrentAthleticLevel(result.assessment?.level ?? currentAthleticLevel);
      setStep(2);
    } catch (err: any) {
      setError(getErrorMessage(err, 'Không thể gửi kết quả đánh giá'));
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
    } catch (err: any) {
      const errorMsg = getErrorMessage(err, 'Không thể gửi thông tin lối sống');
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
              <div style={{ marginBottom: '2rem', paddingBottom: '2rem', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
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
                    <input type="number" value={profile.age} onChange={e => setProfile({ ...profile, age: parseInt(e.target.value) })} className="glass-input" />
                  </div>
                  <div className="form-group">
                    <label>{text('Giới tính', 'Gender')}</label>
                    <select value={profile.gender} onChange={e => setProfile({ ...profile, gender: e.target.value })} className="glass-input">
                      <option value="Male">{text('Nam', 'Male')}</option>
                      <option value="Female">{text('Nữ', 'Female')}</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>{text('Cân nặng (kg)', 'Weight (kg)')}</label>
                    <input type="number" value={profile.weightKg} onChange={e => setProfile({ ...profile, weightKg: parseFloat(e.target.value) })} className="glass-input" />
                  </div>
                  <div className="form-group">
                    <label>{text('Chiều cao (cm)', 'Height (cm)')}</label>
                    <input type="number" value={profile.heightCm} onChange={e => setProfile({ ...profile, heightCm: parseFloat(e.target.value) })} className="glass-input" />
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
                </div>

                <div className="form-actions mt-4">
                  <button type="submit" className="btn-primary w-full" disabled={isSubmitting}>
                    {isSubmitting ? <Loader2 className="spinner" /> : <><RefreshCw size={16} /> {text('Tính lại và tiếp tục', 'Recalculate and continue')}</>}
                    <ArrowRight size={18} />
                  </button>
                </div>
              </form>

            </div>
          ) : (
            <form onSubmit={handleLifestyleSubmit} className="onboarding-form animate-slide-up">
              <h3>{text('Vận động hằng ngày và nghề nghiệp', 'Daily movement and occupation')}</h3>

              <div className="form-group mb-4">
                <label>{text('Nghề nghiệp chính', 'Primary occupation')}</label>
                <select value={lifestyle.occupation} onChange={e => setLifestyle({ ...lifestyle, occupation: e.target.value })} className="glass-input">
                  <option value="DeskWorker">{text('Nhân viên văn phòng', 'Desk worker')}</option>
                  <option value="DeliveryDriver">{text('Tài xế giao hàng', 'Delivery driver')}</option>
                  <option value="ConstructionWorker">{text('Công nhân xây dựng', 'Construction worker')}</option>
                  <option value="FactoryWorker">{text('Công nhân nhà máy', 'Factory worker')}</option>
                  <option value="RetailWorker">{text('Nhân viên bán lẻ', 'Retail worker')}</option>
                  <option value="HealthcareWorker">{text('Nhân viên y tế', 'Healthcare worker')}</option>
                  <option value="Student">{text('Học sinh / Sinh viên', 'Student')}</option>
                  <option value="Other">{text('Khác', 'Other')}</option>
                </select>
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
