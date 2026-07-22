import { useEffect, useState } from 'react';
import { Activity, CheckCircle2, LayoutDashboard, Loader2, LogOut, Settings, ShieldCheck, UserRound } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { adminApi, type AdminAccessResponse } from '../api/adminApi';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import './AdminPage.css';

export default function AdminPage() {
  const { username, logout } = useAuth();
  const { text } = useLanguage();
  const navigate = useNavigate();
  const [access, setAccess] = useState<AdminAccessResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    adminApi.checkAccess()
      .then(setAccess)
      .catch((requestError) => {
        if (requestError.response?.status === 401 || requestError.response?.status === 403) {
          logout();
          navigate('/auth', { replace: true });
          return;
        }
        setError(text('Không thể xác minh quyền quản trị.', 'Unable to verify administrator access.'));
      })
      .finally(() => setLoading(false));
  }, [logout, navigate, text]);

  const handleLogout = () => {
    logout();
    navigate('/', { replace: true });
  };

  return (
    <div className="admin-layout">
      <aside className="admin-sidebar glass-panel">
        <div className="admin-brand">
          <Activity className="brand-icon" />
          <div><strong>WorkoutRag</strong><span>Admin</span></div>
        </div>

        <nav className="admin-nav" aria-label={text('Điều hướng quản trị', 'Admin navigation')}>
          <Link to="/admin" className="admin-nav-item active"><ShieldCheck size={20} /> {text('Tổng quan', 'Overview')}</Link>
          <Link to="/dashboard" className="admin-nav-item"><LayoutDashboard size={20} /> {text('Trang người dùng', 'User dashboard')}</Link>
          <Link to="/settings" className="admin-nav-item"><Settings size={20} /> {text('Cài đặt', 'Settings')}</Link>
        </nav>

        <button type="button" className="admin-nav-item admin-logout" onClick={handleLogout}>
          <LogOut size={20} /> {text('Đăng xuất', 'Log out')}
        </button>
      </aside>

      <main className="admin-main animate-fade-in">
        <header className="admin-header">
          <div>
            <p className="admin-eyebrow">{text('KHU VỰC ĐƯỢC BẢO VỆ', 'PROTECTED AREA')}</p>
            <h1>{text('Bảng quản trị', 'Admin dashboard')}</h1>
            <p>{text('Chào mừng', 'Welcome')}, {username || 'Admin'}.</p>
          </div>
          <div className="admin-role-badge"><ShieldCheck size={18} /> Admin</div>
        </header>

        {loading ? (
          <section className="admin-state glass-panel"><Loader2 className="spinner" size={28} /><p>{text('Đang xác minh quyền với backend...', 'Verifying access with the backend...')}</p></section>
        ) : error ? (
          <section className="admin-state admin-error glass-panel"><p>{error}</p><button className="btn-secondary" onClick={() => window.location.reload()}>{text('Thử lại', 'Retry')}</button></section>
        ) : access ? (
          <>
            <section className="admin-access-card glass-panel">
              <div className="admin-access-icon"><CheckCircle2 size={30} /></div>
              <div>
                <h2>{text('Đã xác minh quyền Admin', 'Admin access verified')}</h2>
                <p>{text('Backend đã xác nhận JWT hiện tại được phép truy cập tài nguyên quản trị.', 'The backend confirmed that the current JWT can access administrator resources.')}</p>
              </div>
            </section>

            <div className="admin-info-grid">
              <section className="admin-info-card glass-panel"><UserRound size={22} /><span>{text('Tài khoản', 'Account')}</span><strong>{access.username}</strong></section>
              <section className="admin-info-card glass-panel"><ShieldCheck size={22} /><span>{text('Vai trò', 'Role')}</span><strong>{access.role}</strong></section>
            </div>

            <section className="admin-empty glass-panel">
              <h2>{text('Sẵn sàng mở rộng chức năng quản trị', 'Ready for admin features')}</h2>
              <p>{text('Phân quyền đã hoạt động. Các trang quản lý người dùng, bài tập RAG và lịch sử toàn hệ thống sẽ được nối khi backend có API tương ứng.', 'Authorization is working. User management, RAG exercise management and system-wide workout history can be connected when their backend APIs are available.')}</p>
            </section>
          </>
        ) : null}
      </main>
    </div>
  );
}
