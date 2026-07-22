import { useState, useEffect } from 'react';
import { Activity, Menu, X, LogOut, LayoutDashboard } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './NavBar.css';

export default function NavBar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated, logout } = useAuth();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/');
    setIsMenuOpen(false);
  };

  return (
    <nav className={`navbar ${isScrolled ? 'scrolled' : ''}`}>
      <div className="nav-container">
        <Link to="/" className="nav-brand">
          <Activity className="brand-icon" size={28} />
          <span className="text-gradient font-heading">WorkoutRag</span>
        </Link>

        {/* Desktop Nav */}
        <div className="nav-links desktop-only">
          <Link to="/" className={`nav-link ${location.pathname === '/' ? 'active' : ''}`}>Trang chủ</Link>
          <a href="/#features" className="nav-link">Tính năng</a>
          <a href="/#how-it-works" className="nav-link">Cách hoạt động</a>
        </div>

        <div className="nav-actions desktop-only">
          {isAuthenticated ? (
            <>
              <Link to="/dashboard" className="btn-secondary">
                <LayoutDashboard size={18} /> Bảng điều khiển
              </Link>
              <button onClick={handleLogout} className="btn-primary" style={{ backgroundColor: 'transparent', border: '1px solid #ef4444', color: '#ef4444' }}>
                <LogOut size={18} /> Đăng xuất
              </button>
            </>
          ) : (
            <>
              <Link to="/auth" className="btn-secondary">Đăng nhập</Link>
              <Link to="/generate" className="btn-primary">Bắt đầu</Link>
            </>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button 
          className="mobile-menu-btn mobile-only"
          onClick={() => setIsMenuOpen(!isMenuOpen)}
        >
          {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Menu */}
      <div className={`mobile-menu ${isMenuOpen ? 'open' : ''} mobile-only`}>
        <div className="mobile-links">
          <Link to="/" className="mobile-link" onClick={() => setIsMenuOpen(false)}>Trang chủ</Link>
          <a href="/#features" className="mobile-link" onClick={() => setIsMenuOpen(false)}>Tính năng</a>
          <a href="/#how-it-works" className="mobile-link" onClick={() => setIsMenuOpen(false)}>Cách hoạt động</a>
          
          <div className="mobile-actions">
            {isAuthenticated ? (
              <>
                <Link to="/dashboard" className="btn-secondary w-full" onClick={() => setIsMenuOpen(false)}>Bảng điều khiển</Link>
                <button onClick={handleLogout} className="btn-primary w-full" style={{ backgroundColor: 'transparent', border: '1px solid #ef4444', color: '#ef4444' }}>Đăng xuất</button>
              </>
            ) : (
              <>
                <Link to="/auth" className="btn-secondary w-full" onClick={() => setIsMenuOpen(false)}>Đăng nhập</Link>
                <Link to="/generate" className="btn-primary w-full" onClick={() => setIsMenuOpen(false)}>Bắt đầu</Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
