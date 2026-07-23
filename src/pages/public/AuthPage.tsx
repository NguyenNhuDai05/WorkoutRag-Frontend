import type { FormEvent } from 'react';
import { Activity, Mail, Lock, User, ArrowRight, AlertCircle, CheckCircle2, Eye, EyeOff } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import './AuthPage.css';
import { useLanguage } from '@/context/LanguageContext';
import { useAuthForm } from '@/features/auth/hooks/useAuthForm';

export default function AuthPage() {
  const navigate = useNavigate();
  const { text } = useLanguage();
  const {
    isLogin,
    username,
    setUsername,
    email,
    setEmail,
    password,
    setPassword,
    showPassword,
    setShowPassword,
    isLoading,
    error,
    success,
    submit,
    toggleMode,
  } = useAuthForm({
    messages: {
      missingToken: text(
        'Không nhận được mã xác thực từ máy chủ.',
        'No authentication token received from the server.',
      ),
      registrationSuccess: text(
        'Đăng ký thành công! Vui lòng đăng nhập.',
        'Registration successful! Please log in.',
      ),
      requestError: text(
        'Đã xảy ra lỗi. Vui lòng thử lại.',
        'An error occurred. Please try again.',
      ),
    },
    onAuthenticated: (role) =>
      navigate(role === 'admin' ? '/admin' : '/dashboard', { replace: true }),
  });

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    void submit();
  };

  return (
    <div className="auth-page">
      {/* Background Orbs */}
      <div className="orb orb-1"></div>
      <div className="orb orb-2"></div>

      <div className="auth-container animate-fade-in">
        {/* Logo */}
        <Link to="/" className="auth-brand">
          <Activity className="brand-icon" size={32} />
          <span className="text-gradient">WorkoutRag</span>
        </Link>

        {/* Auth Card */}
        <div className="auth-card glass-panel">
          <div className="auth-header">
            <h2>{isLogin ? text('Chào mừng bạn trở lại', 'Welcome back') : text('Tạo hồ sơ nền tảng', 'Create your baseline')}</h2>
            <p>
              {isLogin
                ? text('Nhập thông tin đăng nhập để truy cập bảng điều khiển.', 'Enter your credentials to access your dashboard.')
                : text('Đăng ký để bắt đầu tạo các bài tập thông minh.', 'Register to start generating intelligent workouts.')}
            </p>
          </div>

          {error && (
            <div style={{ backgroundColor: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', padding: '0.75rem', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem' }}>
              <AlertCircle size={18} />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div style={{ backgroundColor: 'rgba(16, 185, 129, 0.1)', color: '#10b981', padding: '0.75rem', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem' }}>
              <CheckCircle2 size={18} />
              <span>{success}</span>
            </div>
          )}

          <form className="auth-form" onSubmit={handleSubmit}>
            {/* Username Input */}
            <div className="input-group">
              <label>{text('Tên đăng nhập', 'Username')}</label>
              <div className="input-wrapper">
                <User className="input-icon" size={20} />
                <input
                  type="text"
                  placeholder="athlete_one"
                  className="glass-input"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                />
              </div>
            </div>

            {/* Email Input (Only for Register) */}
            {!isLogin && (
              <div className="input-group animate-slide-up">
                <label>{text('Địa chỉ email', 'Email address')}</label>
                <div className="input-wrapper">
                  <Mail className="input-icon" size={20} />
                  <input
                    type="email"
                    placeholder="athlete@example.com"
                    className="glass-input"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
              </div>
            )}

            {/* Password Input */}
            <div className="input-group">
              <label>{text('Mật khẩu', 'Password')}</label>
              <div className="input-wrapper">
                <Lock className="input-icon" size={20} />
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  className="glass-input"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword((current) => !current)}
                  aria-label={showPassword ? text('Ẩn mật khẩu', 'Hide password') : text('Hiện mật khẩu', 'Show password')}
                  title={showPassword ? text('Ẩn mật khẩu', 'Hide password') : text('Hiện mật khẩu', 'Show password')}
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>

            <button type="submit" className="btn-primary auth-submit" disabled={isLoading}>
              {isLoading ? (
                text('Đang xử lý...', 'Processing...')
              ) : (
                <>
                  {isLogin ? text('Đăng nhập', 'Log in') : text('Khởi tạo hồ sơ', 'Initialize profile')}
                  <ArrowRight size={18} />
                </>
              )}
            </button>
          </form>

          {/* Toggle State */}
          <div className="auth-toggle">
            <span className="text-tertiary">
              {isLogin ? text('Chưa có tài khoản? ', "Don't have an account? ") : text('Đã có tài khoản? ', 'Already have an account? ')}
            </span>
            <button
              type="button"
              onClick={toggleMode}
              className="toggle-btn"
            >
              {isLogin ? text('Đăng ký tại đây', 'Register here') : text('Chuyển sang đăng nhập', 'Log in instead')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
