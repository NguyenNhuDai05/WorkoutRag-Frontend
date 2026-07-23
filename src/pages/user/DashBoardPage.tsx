import { useState, useEffect } from 'react';
import { Activity, Settings, History, Sparkles, TrendingUp, Loader2, X, LogOut, User, Shield, Search, SlidersHorizontal, Dumbbell, CheckCircle2 } from 'lucide-react';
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
  const [statusFilter, setStatusFilter] = useState<'all'|'not-started'|'in-progress'|'completed'>('all');
  const [historySort, setHistorySort] = useState<'newest'|'oldest'|'name'>('newest');
  const [historyProgress, setHistoryProgress] = useState<Record<string, Record<number, boolean>>>({});

  //ADD THIS FUNCTION to handle ticking the checkboxes:
  const toggleExercise = (index: number) => {
    setCompletedExercises(prev => {
      const newState = { ...prev, [index]: !prev[index] };
      //Save progress to the browser's local storage so it remembers if you fresh
      if (selectedWorkoutId) {
        localStorage.setItem(`workout_progress_${selectedWorkoutId}`, JSON.stringify(newState));
        setHistoryProgress(current => ({ ...current, [selectedWorkoutId]: newState }));
      }
      return newState;
    })
  }

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const data = await getWorkoutHistory();
        setHistoryItems(data);
        setHistoryProgress(Object.fromEntries(data.map(item => {
          try {
            const saved = localStorage.getItem(`workout_progress_${item.id}`);
            return [item.id, saved ? JSON.parse(saved) as Record<number, boolean> : {}];
          } catch {
            return [item.id, {}];
          }
        })));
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
  const getProgress = (item: WorkoutHistory, plan: WorkoutPlan | null) => {
    const total = plan?.exercises?.length ?? 0;
    const completed = Math.min(total, Object.values(historyProgress[item.id] ?? {}).filter(Boolean).length);
    const percentage = total ? Math.min(100, Math.round((completed / total) * 100)) : 0;
    const status = completed === 0 ? 'not-started' : completed >= total ? 'completed' : 'in-progress';
    return { total, completed, percentage, status };
  };
  const weeklyWorkoutCount = historyItems.filter(item => dashboardNow - new Date(item.date).getTime() <= 7 * 86400000).length;
  const visibleHistory = historyItems
    .filter((item) => {
      const plan = parseWorkoutJson(item.generatedJson);
      const searchable = [plan?.workoutName, plan?.goal, item.userPrompt, item.equipmentFilter, ...(plan?.exercises.map(exercise => exercise.name) ?? [])].join(' ').toLowerCase();
      const matches = !search || searchable.includes(search.toLowerCase());
      const days = dateFilter === 'week' ? 7 : dateFilter === 'month' ? 30 : Infinity;
      const matchesDate = days === Infinity || dashboardNow - new Date(item.date).getTime() <= days * 86400000;
      const matchesStatus = statusFilter === 'all' || getProgress(item, plan).status === statusFilter;
      return matches && matchesDate && matchesStatus;
    })
    .sort((a, b) => {
      if (historySort === 'name') {
        const aName = parseWorkoutJson(a.generatedJson)?.workoutName ?? '';
        const bName = parseWorkoutJson(b.generatedJson)?.workoutName ?? '';
        return aName.localeCompare(bName);
      }
      const difference = new Date(b.date).getTime() - new Date(a.date).getTime();
      return historySort === 'newest' ? difference : -difference;
    });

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
                <h3 className="stat-value">{weeklyWorkoutCount}</h3>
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
              <div className="history-filters">
                <div className="search-box"><Search size={16}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder={text('Tìm workout...', 'Search workouts...')}/></div>
                <SlidersHorizontal size={16}/>
                <ModernSelect containerClassName="history-filter-select" value={statusFilter} onChange={e=>setStatusFilter(e.target.value as typeof statusFilter)} aria-label={text('Lọc theo trạng thái', 'Filter by status')}>
                  <option value="all">{text('Mọi trạng thái', 'All statuses')}</option>
                  <option value="not-started">{text('Chưa bắt đầu', 'Not started')}</option>
                  <option value="in-progress">{text('Đang tập', 'In progress')}</option>
                  <option value="completed">{text('Hoàn thành', 'Completed')}</option>
                </ModernSelect>
                <ModernSelect containerClassName="history-date-select" value={dateFilter} onChange={e=>setDateFilter(e.target.value as typeof dateFilter)} aria-label={text('Lọc theo thời gian', 'Filter by date')}><option value="all">{text('Tất cả', 'All time')}</option><option value="week">{text('7 ngày', '7 days')}</option><option value="month">{text('30 ngày', '30 days')}</option></ModernSelect>
                <ModernSelect containerClassName="history-sort-select" value={historySort} onChange={e=>setHistorySort(e.target.value as typeof historySort)} aria-label={text('Sắp xếp', 'Sort workouts')}>
                  <option value="newest">{text('Mới nhất', 'Newest')}</option>
                  <option value="oldest">{text('Cũ nhất', 'Oldest')}</option>
                  <option value="name">{text('Tên A–Z', 'Name A–Z')}</option>
                </ModernSelect>
              </div>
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
              ) : visibleHistory.length === 0 ? (
                <div className="history-empty">
                  <History size={30} />
                  <strong>{historyItems.length ? text('Không tìm thấy workout phù hợp', 'No matching workouts') : text('Chưa có workout nào', 'No workouts yet')}</strong>
                  <p>{historyItems.length ? text('Hãy thử thay đổi từ khóa hoặc bộ lọc.', 'Try changing your search or filters.') : text('Hãy tạo workout đầu tiên của bạn.', 'Generate your first workout.')}</p>
                  {historyItems.length ? <button type="button" onClick={() => { setSearch(''); setDateFilter('all'); setStatusFilter('all'); setHistorySort('newest'); }}>{text('Xóa bộ lọc', 'Clear filters')}</button> : <Link to="/generate">{text('Tạo workout', 'Generate workout')}</Link>}
                </div>
              ) : (
                visibleHistory.map((item) => {
                  const { day, month } = formatWorkoutDate(item.date);
                  const parsedWorkout = parseWorkoutJson(item.generatedJson);
                  const workoutName = parsedWorkout?.workoutName || text('Bài tập chưa xác định', 'Unknown workout');
                  const exerciseList = parsedWorkout?.exercises?.map(e => e.name).slice(0, 3).join(', ');
                  const hasMore = parsedWorkout?.exercises && parsedWorkout.exercises.length > 3;
                  const progress = getProgress(item, parsedWorkout);
                  const statusLabel = progress.status === 'completed'
                    ? text('Hoàn thành', 'Completed')
                    : progress.status === 'in-progress'
                      ? text('Đang tập', 'In progress')
                      : text('Chưa bắt đầu', 'Not started');

                  return (
                    <div className="history-item" key={item.id}>
                      <div className="history-date">
                        <span className="day">{day}</span>
                        <span className="month">{month}</span>
                      </div>
                      <div className="history-details">
                        <div className="history-title-row"><h4>{workoutName}</h4><span className={`history-status ${progress.status}`}>{statusLabel}</span></div>
                        <p>{exerciseList || text('Không có bài tập', 'No exercises listed')}{hasMore ? '...' : ''} • {parsedWorkout?.exercises?.length || 0} {text('bài tập', 'exercises')}</p>
                        <div className="history-meta">
                          <span><Dumbbell size={13}/>{item.equipmentFilter || 'Bodyweight'}</span>
                          <span><CheckCircle2 size={13}/>{progress.completed}/{progress.total}</span>
                        </div>
                        <div className="history-progress" aria-label={`${progress.percentage}%`}><i style={{ width: `${progress.percentage}%` }} /></div>
                      </div>
                      <div className="history-actions">
                        <button className="btn-secondary" onClick={() => {
                          setSelectedWorkout(parsedWorkout);
                          setSelectedWorkoutId(item.id); // Track the specific workout ID

                          // Load any previously ticked boxes from memory!
                          const savedProgress = localStorage.getItem(`workout_progress_${item.id}`);
                          setCompletedExercises(savedProgress ? JSON.parse(savedProgress) : {});
                        }}>
                          {progress.status === 'completed' ? text('Xem lại', 'Review') : progress.status === 'in-progress' ? text('Tiếp tục', 'Continue') : text('Xem / Bắt đầu', 'View / Start')}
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
                        <span>{ex.sets} {text('hiệp', 'sets')} {ex.reps ? `× ${ex.reps}` : ''}</span>
                        {ex.rest && <span>· {text('Nghỉ', 'Rest')} {ex.rest}</span>}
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
