import React, { useState } from 'react';
import { Activity, Mail, Lock, User, ArrowRight, AlertCircle, CheckCircle2, Eye, EyeOff } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { authApi } from '../api/authApi';
import './AuthPage.css';
import { useLanguage } from '../context/LanguageContext';

export default function AuthPage() {
  const [isLogin, setIsLogin] = useState(true);

  // Form State
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Request State
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const navigate = useNavigate();
  const { login } = useAuth();
  const { text } = useLanguage();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setIsLoading(true);

    try {
      if (isLogin) {
        // Handle Login
        const response = await authApi.login({ username, password });
        if (response.token) {
          // Save JWT to context/sessionStorage
          let hasCompleted = response.hasCompletedOnboarding;
          const authenticatedRole = login(response.token, hasCompleted);

          console.log("👉 [DEBUG] Raw API Response:", response);

          // Fallback: check if the flag is stored inside the JWT claims
          if (hasCompleted === undefined) {
            try {
              const payload = JSON.parse(atob(response.token.split('.')[1]));
              console.log("👉 [DEBUG] Decoded JWT Payload:", payload);

              if (payload.hasCompletedOnboarding !== undefined) {
                hasCompleted = payload.hasCompletedOnboarding === 'true' || payload.hasCompletedOnboarding === true;
              } else if (payload.HasCompletedOnboarding !== undefined) {
                hasCompleted = payload.HasCompletedOnboarding === 'true' || payload.HasCompletedOnboarding === true;
              }
            } catch (e) {
              console.error("Failed to decode JWT:", e);
            }
          }

          // Guide user to dashboard immediately upon login
          navigate(authenticatedRole === 'Admin' ? '/admin' : '/dashboard');
        } else {
          setError(text('Không nhận được mã xác thực từ máy chủ', 'No authentication token received from the server'));
        }
      } else {
        // Handle Register
        const response = await authApi.register({ username, email, password });
        // C# controller returns: new { message = "User registered...", userId = user.Id }
        setSuccess(response.message || text('Đăng ký thành công! Vui lòng đăng nhập.', 'Registration successful! Please log in.'));

        // Reset specific fields and switch to login view
        setPassword('');
        setIsLogin(true);
      }
    } catch (err: any) {
      // Safely extract error from axios response
      if (err.response && err.response.data) {
        const errorData = err.response.data;
        if (typeof errorData === 'string') {
          setError(errorData);
        } else if (errorData.message) {
          setError(errorData.message);
        } else {
          setError(text('Đã xảy ra lỗi. Vui lòng thử lại.', 'An error occurred. Please try again.'));
        }
      } else {
        setError(text('Lỗi kết nối. Hãy đảm bảo backend đang hoạt động.', 'Network error. Make sure the backend is running.'));
      }
    } finally {
      setIsLoading(false);
    }
  };

  const toggleMode = () => {
    setIsLogin(!isLogin);
    setError(null);
    setSuccess(null);
    setPassword('');
    setShowPassword(false);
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
