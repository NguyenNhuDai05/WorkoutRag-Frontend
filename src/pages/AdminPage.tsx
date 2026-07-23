import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Activity, BarChart3, BookOpen, ClipboardList, Clock3, Dumbbell, Pencil, Shield, Trash2, UserPlus, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import { adminApi } from '../api/adminApi';
import { getApiErrorMessage } from '../api/client';
import type { AdminExercise, AdminExerciseRequest, AdminUser, AdminWorkout, UserRole } from '../api/types';
import EditableCombobox from '../components/EditableCombobox';
import ModernSelect from '../components/ModernSelect';
import './AdminPage.css';

type Tab = 'overview' | 'users' | 'exercises' | 'workouts';
type ExerciseSuggestionField = 'equipment' | 'difficultyLevel' | 'movementPattern' | 'exerciseType';

const emptyExercise: AdminExerciseRequest = {
  name: '',
  description: '',
  equipment: 'Bodyweight',
  difficultyLevel: 'Beginner',
  movementPattern: 'Push',
  exerciseType: 'Compound',
  musclesTargeted: [],
};

const defaultSuggestions: Record<ExerciseSuggestionField, string[]> = {
  equipment: ['Bodyweight', 'Dumbbell', 'Barbell', 'Resistance Band', 'Kettlebell', 'Cable', 'Machine', 'Bench', 'Box'],
  difficultyLevel: ['Beginner', 'Intermediate', 'Advanced', 'Elite'],
  movementPattern: ['Push', 'Pull', 'Squat', 'Hinge', 'Lunge', 'Carry', 'Core', 'Rotation', 'Locomotion'],
  exerciseType: ['Compound', 'Isolation', 'Mobility', 'Plyometric', 'Cardio', 'Corrective', 'Warm-up'],
};

const countBy = <T,>(items: T[], getValue: (item: T) => string) =>
  [...items.reduce((counts, item) => {
    const value = getValue(item) || 'Chưa xác định';
    counts.set(value, (counts.get(value) ?? 0) + 1);
    return counts;
  }, new Map<string, number>())]
    .map(([label, count]) => ({ label, count }))
    .sort((a, b) => b.count - a.count);

export default function AdminPage() {
  const [tab, setTab] = useState<Tab>('overview');
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [exercises, setExercises] = useState<AdminExercise[]>([]);
  const [workouts, setWorkouts] = useState<AdminWorkout[]>([]);
  const [form, setForm] = useState<AdminExerciseRequest>(emptyExercise);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [overviewNow] = useState(() => Date.now());

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const [userData, exerciseData, workoutData] = await Promise.all([
        adminApi.getUsers(),
        adminApi.getExercises(),
        adminApi.getWorkouts(),
      ]);
      setUsers(userData);
      setExercises(exerciseData);
      setWorkouts(workoutData);
    } catch (err: unknown) {
      setError(getApiErrorMessage(err, 'Không thể tải dữ liệu quản trị.'));
    } finally {
      setLoading(false);
    }
  };

  // The initial admin data load is intentionally performed once on mount.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { void load(); }, []);

  const filteredUsers = useMemo(
    () => users.filter(user =>
      `${user.username} ${user.email}`.toLowerCase().includes(search.toLowerCase())
    ),
    [users, search],
  );

  const filteredExercises = useMemo(
    () => exercises.filter(exercise =>
      `${exercise.name} ${exercise.equipment} ${exercise.movementPattern}`
        .toLowerCase()
        .includes(search.toLowerCase())
    ),
    [exercises, search],
  );

  const exerciseSuggestions = useMemo(() => {
    const build = (field: ExerciseSuggestionField) => [
      ...new Set([...defaultSuggestions[field], ...exercises.map(exercise => exercise[field])]),
    ];
    return {
      equipment: build('equipment'),
      difficultyLevel: build('difficultyLevel'),
      movementPattern: build('movementPattern'),
      exerciseType: build('exerciseType'),
    };
  }, [exercises]);

  const overview = useMemo(() => {
    const sevenDays = 7 * 24 * 60 * 60 * 1000;
    const thirtyDays = 30 * 24 * 60 * 60 * 1000;
    return {
      admins: users.filter(user => user.role === 'admin').length,
      customers: users.filter(user => user.role === 'customer').length,
      newUsers: users.filter(user => overviewNow - new Date(user.createdAt).getTime() <= thirtyDays).length,
      recentWorkoutCount: workouts.filter(workout => overviewNow - new Date(workout.createdAt).getTime() <= sevenDays).length,
      athleticLevels: countBy(users, user => user.athleticLevel),
      difficulties: countBy(exercises, exercise => exercise.difficultyLevel),
      equipment: countBy(exercises, exercise => exercise.equipment).slice(0, 5),
      recentWorkouts: [...workouts]
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        .slice(0, 4),
    };
  }, [users, exercises, workouts, overviewNow]);

  const updateRole = async (user: AdminUser, role: UserRole) => {
    try {
      const updated = await adminApi.updateUserRole(user.id, role);
      setUsers(items => items.map(item => item.id === updated.id ? updated : item));
    } catch (err: unknown) {
      setError(getApiErrorMessage(err, 'Không thể cập nhật vai trò.'));
    }
  };

  const deleteUser = async (user: AdminUser) => {
    if (!window.confirm(`Xóa người dùng ${user.username}?`)) return;
    try {
      await adminApi.deleteUser(user.id);
      setUsers(items => items.filter(item => item.id !== user.id));
    } catch (err: unknown) {
      setError(getApiErrorMessage(err, 'Không thể xóa người dùng.'));
    }
  };

  const saveExercise = async (event: FormEvent) => {
    event.preventDefault();
    try {
      if (editingId) {
        const updated = await adminApi.updateExercise(editingId, form);
        setExercises(items => items.map(item => item.id === updated.id ? updated : item));
      } else {
        const created = await adminApi.createExercise(form);
        setExercises(items => [created, ...items]);
      }
      setForm(emptyExercise);
      setEditingId(null);
    } catch (err: unknown) {
      setError(getApiErrorMessage(err, 'Không thể lưu bài tập.'));
    }
  };

  const deleteExercise = async (exercise: AdminExercise) => {
    if (!window.confirm(`Xóa bài tập ${exercise.name}?`)) return;
    try {
      await adminApi.deleteExercise(exercise.id);
      setExercises(items => items.filter(item => item.id !== exercise.id));
    } catch (err: unknown) {
      setError(getApiErrorMessage(err, 'Không thể xóa bài tập.'));
    }
  };

  const updateExerciseField = (field: ExerciseSuggestionField, value: string) => {
    setForm(current => ({ ...current, [field]: value }));
  };

  const tabs: Array<[Tab, string, typeof Shield]> = [
    ['overview', 'Tổng quan', Shield],
    ['users', 'Người dùng', Users],
    ['exercises', 'Bài tập', BookOpen],
    ['workouts', 'Lịch sử workout', ClipboardList],
  ];

  const renderContent = () => {
    if (loading) return <div className="admin-panel">Đang tải dữ liệu...</div>;

    if (tab === 'overview') {
      const maxAthleticLevel = Math.max(...overview.athleticLevels.map(item => item.count), 1);
      const maxDifficulty = Math.max(...overview.difficulties.map(item => item.count), 1);
      return (
        <section className="admin-overview">
          <div className="admin-stats">
            <div className="admin-stat">
              <Users />
              <span>Người dùng<h2>{users.length}</h2><small><UserPlus size={13} /> {overview.newUsers} mới trong 30 ngày</small></span>
            </div>
            <div className="admin-stat">
              <BookOpen />
              <span>Bài tập<h2>{exercises.length}</h2><small><Dumbbell size={13} /> {overview.equipment.length} nhóm thiết bị phổ biến</small></span>
            </div>
            <div className="admin-stat">
              <ClipboardList />
              <span>Workout đã tạo<h2>{workouts.length}</h2><small><Clock3 size={13} /> {overview.recentWorkoutCount} trong 7 ngày</small></span>
            </div>
          </div>

          <div className="admin-overview-grid">
            <article className="admin-panel admin-overview-card">
              <div className="admin-card-heading">
                <div><BarChart3 size={18} /><span><h3>Trình độ người dùng</h3><p>Phân bố athletic level hiện tại</p></span></div>
                <small>{users.length} tài khoản</small>
              </div>
              <div className="admin-chart-list">
                {overview.athleticLevels.map(item => (
                  <div className="admin-chart-row" key={item.label}>
                    <span>{item.label}</span>
                    <div><i style={{ width: `${(item.count / maxAthleticLevel) * 100}%` }} /></div>
                    <strong>{item.count}</strong>
                  </div>
                ))}
              </div>
              <div className="admin-role-summary">
                <span><i className="role-dot admin-dot" /> Admin <strong>{overview.admins}</strong></span>
                <span><i className="role-dot customer-dot" /> Customer <strong>{overview.customers}</strong></span>
              </div>
            </article>

            <article className="admin-panel admin-overview-card">
              <div className="admin-card-heading">
                <div><Dumbbell size={18} /><span><h3>Kho bài tập</h3><p>Độ khó và thiết bị phổ biến</p></span></div>
                <small>{exercises.length} bài tập</small>
              </div>
              <div className="admin-chart-list compact">
                {overview.difficulties.map(item => (
                  <div className="admin-chart-row" key={item.label}>
                    <span>{item.label}</span>
                    <div><i style={{ width: `${(item.count / maxDifficulty) * 100}%` }} /></div>
                    <strong>{item.count}</strong>
                  </div>
                ))}
              </div>
              <div className="admin-chip-list">
                {overview.equipment.map(item => <span key={item.label}>{item.label}<b>{item.count}</b></span>)}
              </div>
            </article>

            <article className="admin-panel admin-overview-card admin-activity-card">
              <div className="admin-card-heading">
                <div><Activity size={18} /><span><h3>Hoạt động gần đây</h3><p>Các workout mới được tạo</p></span></div>
                <button type="button" onClick={() => setTab('workouts')}>Xem tất cả</button>
              </div>
              <div className="admin-activity-list">
                {overview.recentWorkouts.length > 0 ? overview.recentWorkouts.map(workout => (
                  <div className="admin-activity-item" key={workout.id}>
                    <span className="admin-activity-avatar">{workout.username.slice(0, 1).toUpperCase()}</span>
                    <span><strong>{workout.username}</strong><small>{workout.userPrompt || 'Workout cá nhân hóa'}</small></span>
                    <time>{new Date(workout.createdAt).toLocaleDateString('vi-VN')}</time>
                  </div>
                )) : <p className="admin-empty-state">Chưa có workout nào được tạo.</p>}
              </div>
            </article>
          </div>
        </section>
      );
    }

    if (tab === 'users') {
      return (
        <section className="admin-panel">
          <div className="admin-toolbar">
            <h2>Quản lý người dùng</h2>
            <input value={search} onChange={event => setSearch(event.target.value)} placeholder="Tìm username hoặc email" />
          </div>
          <div className="admin-table-wrap">
            <table>
              <thead><tr><th>Username</th><th>Email</th><th>Cấp độ</th><th>Vai trò</th><th>Thao tác</th></tr></thead>
              <tbody>
                {filteredUsers.map(user => (
                  <tr key={user.id}>
                    <td>{user.username}</td>
                    <td>{user.email}</td>
                    <td>{user.athleticLevel}</td>
                    <td>
                      <ModernSelect value={user.role} onChange={event => void updateRole(user, event.target.value as UserRole)}>
                        <option value="customer">Customer</option>
                        <option value="admin">Admin</option>
                      </ModernSelect>
                    </td>
                    <td><button className="icon-danger" onClick={() => void deleteUser(user)} title="Xóa"><Trash2 size={17} /></button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      );
    }

    if (tab === 'exercises') {
      return (
        <section className="admin-exercise-layout">
          <form className="admin-panel admin-form" onSubmit={saveExercise}>
            <h2>{editingId ? 'Sửa bài tập' : 'Thêm bài tập'}</h2>

            <label className="admin-form-full">
              Tên bài tập
              <input value={form.name} onChange={event => setForm(current => ({ ...current, name: event.target.value }))} required />
            </label>

            <label className="admin-form-full admin-description-field">
              Mô tả
              <textarea value={form.description} onChange={event => setForm(current => ({ ...current, description: event.target.value }))} required />
            </label>

            <label>
              Thiết bị
              <EditableCombobox value={form.equipment} suggestions={exerciseSuggestions.equipment} onChange={value => updateExerciseField('equipment', value)} required />
            </label>
            <label>
              Độ khó
              <EditableCombobox value={form.difficultyLevel} suggestions={exerciseSuggestions.difficultyLevel} onChange={value => updateExerciseField('difficultyLevel', value)} required />
            </label>
            <label>
              Kiểu chuyển động
              <EditableCombobox value={form.movementPattern} suggestions={exerciseSuggestions.movementPattern} onChange={value => updateExerciseField('movementPattern', value)} required />
            </label>
            <label>
              Loại bài tập
              <EditableCombobox value={form.exerciseType} suggestions={exerciseSuggestions.exerciseType} onChange={value => updateExerciseField('exerciseType', value)} required />
            </label>

            <label className="admin-form-full">
              Nhóm cơ tác động
              <input
                value={form.musclesTargeted.join(', ')}
                onChange={event => setForm(current => ({
                  ...current,
                  musclesTargeted: event.target.value.split(',').map(value => value.trim()).filter(Boolean),
                }))}
                placeholder="Ví dụ: Chest, Triceps, Shoulders"
              />
            </label>

            <div className="admin-form-actions">
              <button className="btn-primary" type="submit">{editingId ? 'Cập nhật' : 'Thêm bài tập'}</button>
              {editingId && (
                <button type="button" className="btn-secondary" onClick={() => { setEditingId(null); setForm(emptyExercise); }}>
                  Hủy
                </button>
              )}
            </div>
          </form>

          <div className="admin-panel">
            <div className="admin-toolbar">
              <h2>Kho bài tập ({filteredExercises.length})</h2>
              <input value={search} onChange={event => setSearch(event.target.value)} placeholder="Tìm bài tập..." />
            </div>
            <div className="admin-exercise-list">
              {filteredExercises.map(exercise => (
                <article key={exercise.id} className="admin-exercise-item">
                  <div>
                    <h3>{exercise.name}</h3>
                    <p>{exercise.description}</p>
                    <small>{exercise.equipment} · {exercise.difficultyLevel} · {exercise.movementPattern}</small>
                  </div>
                  <div>
                    <button className="icon-button" onClick={() => { setEditingId(exercise.id); setForm({ ...exercise }); }} title="Chỉnh sửa"><Pencil size={17} /></button>
                    <button className="icon-danger" onClick={() => void deleteExercise(exercise)} title="Xóa"><Trash2 size={17} /></button>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      );
    }

    return (
      <section className="admin-panel">
        <div className="admin-toolbar">
          <h2>Lịch sử workout ({workouts.length})</h2>
          <input value={search} onChange={event => setSearch(event.target.value)} placeholder="Tìm người dùng hoặc prompt" />
        </div>
        <div className="admin-workout-list">
          {workouts
            .filter(workout => `${workout.username} ${workout.email} ${workout.userPrompt}`.toLowerCase().includes(search.toLowerCase()))
            .map(workout => (
              <article key={workout.id} className="admin-workout-item">
                <div>
                  <h3>{workout.username} <span>{workout.email}</span></h3>
                  <p>{workout.userPrompt}</p>
                  <small>{workout.equipmentFilter} · {new Date(workout.createdAt).toLocaleString('vi-VN')}</small>
                </div>
                <details><summary>Xem JSON</summary><pre>{workout.rawAiJson || 'Không có dữ liệu'}</pre></details>
              </article>
            ))}
        </div>
      </section>
    );
  };

  return (
    <div className="admin-page">
      <header className="admin-header">
        <Link to="/dashboard" className="admin-brand"><Activity size={28} /><span className="text-gradient">WorkoutRag Admin</span></Link>
        <Link to="/dashboard" className="btn-secondary">Về dashboard</Link>
      </header>
      <main className="admin-container">
        <div className="admin-title">
          <div>
            <p className="admin-kicker">KHU VỰC QUẢN TRỊ</p>
            <h1>Quản lý WorkoutRag</h1>
            <p>Quản lý người dùng, kho bài tập và lịch sử tạo giáo án.</p>
          </div>
          <button className="btn-secondary" onClick={() => void load()}>Làm mới</button>
        </div>
        {error && <div className="admin-error">{error}</div>}
        <nav className="admin-tabs">
          {tabs.map(([value, label, Icon]) => (
            <button key={value} className={tab === value ? 'active' : ''} onClick={() => { setTab(value); setSearch(''); }}>
              <Icon size={18} />{label}
            </button>
          ))}
        </nav>
        {renderContent()}
      </main>
    </div>
  );
}
