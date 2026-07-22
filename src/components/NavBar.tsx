import { useState, useEffect } from 'react';
import { Activity, Menu, X, LogOut, LayoutDashboard } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './NavBar.css';
import { useLanguage } from '../context/LanguageContext';

export default function NavBar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated, logout } = useAuth();
  const { text } = useLanguage();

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
          <Link to="/" className={`nav-link ${location.pathname === '/' ? 'active' : ''}`}>{text('Trang chủ', 'Home')}</Link>
          <a href="/#features" className="nav-link">{text('Tính năng', 'Features')}</a>
          <a href="/#how-it-works" className="nav-link">{text('Cách hoạt động', 'How it works')}</a>
        </div>

        <div className="nav-actions desktop-only">
          {isAuthenticated ? (
            <>
              <Link to="/dashboard" className="btn-secondary">
                <LayoutDashboard size={18} /> {text('Bảng điều khiển', 'Dashboard')}
              </Link>
              <button onClick={handleLogout} className="btn-primary" style={{ backgroundColor: 'transparent', border: '1px solid #ef4444', color: '#ef4444' }}>
                <LogOut size={18} /> {text('Đăng xuất', 'Log out')}
              </button>
            </>
          ) : (
            <>
              <Link to="/auth" className="btn-secondary">{text('Đăng nhập', 'Log in')}</Link>
              <Link to="/generate" className="btn-primary">{text('Bắt đầu', 'Get started')}</Link>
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
          <Link to="/" className="mobile-link" onClick={() => setIsMenuOpen(false)}>{text('Trang chủ', 'Home')}</Link>
          <a href="/#features" className="mobile-link" onClick={() => setIsMenuOpen(false)}>{text('Tính năng', 'Features')}</a>
          <a href="/#how-it-works" className="mobile-link" onClick={() => setIsMenuOpen(false)}>{text('Cách hoạt động', 'How it works')}</a>
          
          <div className="mobile-actions">
            {isAuthenticated ? (
              <>
                <Link to="/dashboard" className="btn-secondary w-full" onClick={() => setIsMenuOpen(false)}>{text('Bảng điều khiển', 'Dashboard')}</Link>
                <button onClick={handleLogout} className="btn-primary w-full" style={{ backgroundColor: 'transparent', border: '1px solid #ef4444', color: '#ef4444' }}>{text('Đăng xuất', 'Log out')}</button>
              </>
            ) : (
              <>
                <Link to="/auth" className="btn-secondary w-full" onClick={() => setIsMenuOpen(false)}>{text('Đăng nhập', 'Log in')}</Link>
                <Link to="/generate" className="btn-primary w-full" onClick={() => setIsMenuOpen(false)}>{text('Bắt đầu', 'Get started')}</Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
