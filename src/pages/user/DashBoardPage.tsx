import { useState, useEffect } from 'react';
import { Activity, Settings, History, Sparkles, TrendingUp, Loader2, X, LogOut, User, Shield, Search, SlidersHorizontal } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { getWorkoutHistory, type WorkoutHistory, type WorkoutPlan } from '../../api/workoutApi';
import { normalizeWorkoutPlan } from '../../api/types';
import { getApiErrorMessage } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import './DashboardPage.css';
import { useLanguage } from '../../context/LanguageContext';
import ModernSelect from '../../components/ModernSelect';

export default function DashboardPage() {
  const { logout, username, role } = useAuth();
  const navigate = useNavigate();
  const { language, text } = useLanguage();
  const [dashboardNow] = useState(() => Date.now());
  const [historyItems, setHistoryItems] = useState<WorkoutHistory[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedWorkout, setSelectedWorkout] = useState<WorkoutPlan | null>(null);

  const [selectedWorkoutId, setSelectedWorkoutId] = useState<string | null>(null);
  const [completedExercises, setCompletedExercises] = useState<Record<number, boolean>>({});
  const [search, setSearch] = useState('');
  const [dateFilter, setDateFilter] = useState<'all'|'week'|'month'>('all');

  //ADD THIS FUNCTION to handle ticking the checkboxes:
  const toggleExercise = (index: number) => {
    setCompletedExercises(prev => {
      const newState = { ...prev, [index]: !prev[index] };
      //Save progress to the browser's local storage so it remembers if you fresh
      if (selectedWorkoutId) {
        localStorage.setItem(`workout_progress_${selectedWorkoutId}`, JSON.stringify(newState));
      }
      return newState;
    })
  }

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const data = await getWorkoutHistory();
        setHistoryItems(data);
      } catch (error: unknown) {
        setError(getApiErrorMessage(error, 'Không thể tải lịch sử tập luyện'));
      } finally {
        setIsLoading(false);
      }
    };

    fetchHistory();
  }, []);

  const formatWorkoutDate = (dateString: string) => {
    try {
      const date = new Date(dateString);
      const day = date.getDate().toString().padStart(2, '0');
      const month = date.toLocaleString(language === 'vi' ? 'vi-VN' : 'en-US', { month: 'short' });
      return { day, month };
    } catch {
      return { day: '--', month: '---' };
    }
  };

  const parseWorkoutJson = (jsonString: string): WorkoutPlan | null => {
    try {
      return normalizeWorkoutPlan(JSON.parse(jsonString));
    } catch {
      return null;
    }
  };

  const calculateTotalExercises = () => {
    return historyItems.reduce((acc, curr) => {
      const parsed = parseWorkoutJson(curr.generatedJson);
      return acc + (parsed?.exercises?.length || 0);
    }, 0);
  };
  const visibleHistory = historyItems.filter((item) => { const plan = parseWorkoutJson(item.generatedJson); const matches = !search || plan?.workoutName.toLowerCase().includes(search.toLowerCase()); const days = dateFilter === 'week' ? 7 : dateFilter === 'month' ? 30 : Infinity; return matches && (days === Infinity || dashboardNow - new Date(item.date).getTime() <= days * 86400000); });

  return (
    <div className="dashboard-layout">
      {/* Sidebar Nav */}
      <aside className="sidebar glass-panel">
        <div className="sidebar-header">
          <Activity className="brand-icon" />
          <span className="brand-text text-gradient">WorkoutRag</span>
        </div>

        <nav className="sidebar-nav">
          <Link to="/generate" className="nav-item primary-nav">
            <Sparkles size={20} />
            <span className="nav-text">{text('Bài tập mới', 'New workout')}</span>
          </Link>

          <div className="nav-section">
            <p className="nav-section-title">{text('Danh mục', 'Menu')}</p>
            <button className="nav-item active">
              <History size={20} />
              <span className="nav-text">{text('Lịch sử', 'History')}</span>
            </button>
            <Link to="/profile" className="nav-item">
              <User size={20} />
              <span className="nav-text">{text('Hồ sơ vận động viên', 'Athlete profile')}</span>
            </Link>
          </div>
        </nav>

        <div className="sidebar-footer">
          <Link to="/settings" className="nav-item">
            <Settings size={20} />
            <span className="nav-text">{text('Cài đặt', 'Settings')}</span>
          </Link>
          {role === 'admin' && <Link to="/admin" className="nav-item">
            <Shield size={20} />
            <span className="nav-text">Quản trị hệ thống</span>
          </Link>}
          <button className="nav-item logout-btn" onClick={() => { logout(); navigate('/'); }} style={{ color: '#ef4444' }}>
            <LogOut size={20} />
            <span className="nav-text">{text('Đăng xuất', 'Log out')}</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="dashboard-main animate-fade-in">
        <header className="dashboard-header">
          <div>
            <h1>{text('Chào mừng trở lại', 'Welcome back')}, {username || text('Vận động viên', 'Athlete')}</h1>
            <p className="text-secondary">{text('Đây là hoạt động tập luyện gần đây của bạn.', 'Here is your recent training activity.')}</p>
          </div>
          <div className="header-actions">
            <Link to="/generate" className="btn-primary">
              <Sparkles size={16} /> {text('Tạo giáo án', 'Generate protocol')}
            </Link>
          </div>
        </header>

        <div className="dashboard-grid">
          {/* Stats Row */}
          <div className="stats-row">
            <div className="stat-card glass-panel">
              <div className="stat-icon-wrapper">
                <Activity size={24} className="text-emerald" />
              </div>
              <div className="stat-info">
                <p className="stat-label">{text('Buổi tập tuần này', 'Workouts this week')}</p>
                <h3 className="stat-value">{historyItems.length}</h3>
              </div>
            </div>

            <div className="stat-card glass-panel">
              <div className="stat-icon-wrapper">
                <History size={24} className="text-blue" />
              </div>
              <div className="stat-info">
                <p className="stat-label">{text('Tổng thời gian', 'Total time')}</p>
                <h3 className="stat-value">
                  {calculateTotalExercises() * 5} {text('phút', 'mins')}
                </h3>
              </div>
            </div>

            <div className="stat-card glass-panel">
              <div className="stat-icon-wrapper">
                <TrendingUp size={24} className="text-purple" />
              </div>
              <div className="stat-info">
                <p className="stat-label">{text('Tổng số bài tập', 'Total exercises')}</p>
                <h3 className="stat-value">
                  {calculateTotalExercises()}
                </h3>
              </div>
            </div>
          </div>

          {/* History Table */}
          <div className="history-section glass-panel">
            <div className="section-header">
              <h2>{text('Các buổi tập gần đây', 'Recent workouts')}</h2>
              <div className="history-filters"><div className="search-box"><Search size={16}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search workouts..."/></div><SlidersHorizontal size={16}/><ModernSelect containerClassName="history-date-select" value={dateFilter} onChange={e=>setDateFilter(e.target.value as typeof dateFilter)} aria-label={text('Lọc theo thời gian', 'Filter by date')}><option value="all">{text('Tất cả', 'All time')}</option><option value="week">{text('7 ngày', '7 days')}</option><option value="month">{text('30 ngày', '30 days')}</option></ModernSelect></div>
            </div>

            <div className="history-list">
              {isLoading ? (
                <div style={{ display: 'flex', justifyContent: 'center', padding: '2rem' }}>
                  <Loader2 className="spinner" size={32} />
                </div>
              ) : error ? (
                <div style={{ color: '#ef4444', padding: '1rem', textAlign: 'center' }}>
                  {error}
                </div>
              ) : historyItems.length === 0 ? (
                <div style={{ color: 'var(--text-secondary)', padding: '2rem', textAlign: 'center' }}>
                  {text('Chưa có bài tập nào. Hãy tạo bài tập đầu tiên!', 'No workouts yet. Generate your first one!')}
                </div>
              ) : (
                visibleHistory.map((item) => {
                  const { day, month } = formatWorkoutDate(item.date);
                  const parsedWorkout = parseWorkoutJson(item.generatedJson);
                  const workoutName = parsedWorkout?.workoutName || text('Bài tập chưa xác định', 'Unknown workout');
                  const exerciseList = parsedWorkout?.exercises?.map(e => e.name).slice(0, 3).join(', ');
                  const hasMore = parsedWorkout?.exercises && parsedWorkout.exercises.length > 3;

                  return (
                    <div className="history-item" key={item.id}>
                      <div className="history-date">
                        <span className="day">{day}</span>
                        <span className="month">{month}</span>
                      </div>
                      <div className="history-details">
                        <h4>{workoutName}</h4>
                        <p>{exerciseList || text('Không có bài tập', 'No exercises listed')}{hasMore ? '...' : ''} • {parsedWorkout?.exercises?.length || 0} {text('bài tập', 'exercises')}</p>
                      </div>
                      <div className="history-actions">
                        <button className="btn-secondary" onClick={() => {
                          setSelectedWorkout(parsedWorkout);
                          setSelectedWorkoutId(item.id); // Track the specific workout ID

                          // Load any previously ticked boxes from memory!
                          const savedProgress = localStorage.getItem(`workout_progress_${item.id}`);
                          setCompletedExercises(savedProgress ? JSON.parse(savedProgress) : {});
                        }}>
                          {text('Xem / Bắt đầu', 'View / Start')}
                        </button>

                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div >
      </main >

      {/* Detail View Modal */}
      {
        selectedWorkout && (
          <div className="modal-overlay animate-fade-in" onClick={() => setSelectedWorkout(null)}>
            <div className="modal-content glass-panel animate-slide-up" onClick={(e) => e.stopPropagation()}>
              <button className="modal-close" onClick={() => setSelectedWorkout(null)}>
                <X size={24} />
              </button>

              <div className="modal-header">
                <h2 className="text-gradient">{selectedWorkout.workoutName}</h2>
                <p className="text-secondary">{text('Chi tiết giáo án tập luyện', 'Workout protocol breakdown')}</p>
              </div>

              <ul style={{ listStyle: 'none', padding: 0 }}>
                {selectedWorkout.exercises?.map((ex, idx) => (
                  <li
                    key={idx}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '16px',
                      padding: '12px 0',
                      borderBottom: '1px solid rgba(255,255,255,0.1)',
                      // Fade and strike-through if completed!
                      opacity: completedExercises[idx] ? 0.5 : 1,
                      textDecoration: completedExercises[idx] ? 'line-through' : 'none',
                      transition: 'all 0.2s ease'
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={!!completedExercises[idx]}
                      onChange={() => toggleExercise(idx)}
                      style={{ width: '24px', height: '24px', cursor: 'pointer', accentColor: '#10b981' }}
                    />
                    <div>
                      <strong style={{ fontSize: '1.1rem' }}>{ex.name}</strong>
                      <div className="exercise-meta" style={{ marginTop: '4px', color: 'var(--text-secondary)' }}>
                        {ex.sets} {text('hiệp', 'sets')} {ex.reps ? `× ${ex.reps}` : ''}
                      </div>
                    </div>
                  </li>
                ))}
              </ul>

              <div className="modal-actions">
                <button className="btn-primary w-full" onClick={() => setSelectedWorkout(null)}>
                  {text('Đóng', 'Close')}
                </button>
              </div>
            </div>
          </div>
        )
      }
    </div >
  );
}
