import {
  CalendarDays,
  ClipboardList,
  Clock3,
  Database,
  Dumbbell,
  Users,
} from 'lucide-react';

import type { AdminWorkout } from '@/features/admin/types';
import EditableCombobox from '@/components/EditableCombobox';
import ModernSelect from '@/components/ModernSelect';
import { useLanguage } from '@/context/LanguageContext';
import type {
  WorkoutPeriod,
  WorkoutSort,
} from '@/features/admin/model/adminModel';

export type WorkoutSummary = {
  total: number;
  recent: number;
  creators: number;
  completed: number;
};

type WorkoutsSectionProps = {
  workouts: AdminWorkout[];
  filteredWorkouts: AdminWorkout[];
  summary: WorkoutSummary;
  equipmentOptions: string[];
  search: string;
  equipmentFilter: string;
  period: WorkoutPeriod;
  sort: WorkoutSort;
  onSearchChange: (value: string) => void;
  onEquipmentFilterChange: (value: string) => void;
  onPeriodChange: (value: WorkoutPeriod) => void;
  onSortChange: (value: WorkoutSort) => void;
  onClearFilters: () => void;
};

export function WorkoutsSection({
  workouts,
  filteredWorkouts,
  summary,
  equipmentOptions,
  search,
  equipmentFilter,
  period,
  sort,
  onSearchChange,
  onEquipmentFilterChange,
  onPeriodChange,
  onSortChange,
  onClearFilters,
}: WorkoutsSectionProps) {
  const { language, text } = useLanguage();
  const hasFilters = Boolean(search || equipmentFilter || period !== 'all');

  return (
    <section className="admin-workout-layout">
      <div className="admin-user-summary admin-workout-summary">
        <article>
          <span>
            <ClipboardList size={18} />
          </span>
          <div>
            <small>{text('Tổng workout', 'Total workouts')}</small>
            <strong>{summary.total}</strong>
          </div>
        </article>
        <article>
          <span>
            <CalendarDays size={18} />
          </span>
          <div>
            <small>{text('Trong 7 ngày', 'Last 7 days')}</small>
            <strong>{summary.recent}</strong>
          </div>
        </article>
        <article>
          <span>
            <Users size={18} />
          </span>
          <div>
            <small>{text('Người dùng đã tạo', 'Active creators')}</small>
            <strong>{summary.creators}</strong>
          </div>
        </article>
        <article>
          <span>
            <Database size={18} />
          </span>
          <div>
            <small>{text('Có kết quả AI', 'With AI result')}</small>
            <strong>{summary.completed}</strong>
          </div>
        </article>
      </div>

      <section className="admin-panel admin-workout-panel">
        <div className="admin-toolbar admin-workout-toolbar">
          <div>
            <h2>{text('Lịch sử workout', 'Workout history')}</h2>
            <p>
              {text(
                `Hiển thị ${filteredWorkouts.length} trong ${workouts.length} workout`,
                `Showing ${filteredWorkouts.length} of ${workouts.length} workouts`,
              )}
            </p>
          </div>
          <input
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder={text(
              'Tìm người dùng, prompt hoặc thiết bị',
              'Search user, prompt or equipment',
            )}
          />
        </div>

        <div className="admin-workout-filters">
          <EditableCombobox
            value={equipmentFilter}
            onChange={onEquipmentFilterChange}
            suggestions={equipmentOptions}
            placeholder={text(
              'Nhập hoặc chọn thiết bị',
              'Type or select equipment',
            )}
          />
          <ModernSelect
            value={period}
            onChange={(event) =>
              onPeriodChange(event.target.value as WorkoutPeriod)
            }
            aria-label={text('Lọc theo thời gian', 'Filter by time')}
          >
            <option value="all">{text('Mọi thời gian', 'All time')}</option>
            <option value="today">{text('Hôm nay', 'Today')}</option>
            <option value="7days">{text('7 ngày qua', 'Last 7 days')}</option>
            <option value="30days">
              {text('30 ngày qua', 'Last 30 days')}
            </option>
          </ModernSelect>
          <ModernSelect
            value={sort}
            onChange={(event) =>
              onSortChange(event.target.value as WorkoutSort)
            }
            aria-label={text('Sắp xếp workout', 'Sort workouts')}
          >
            <option value="newest">
              {text('Mới nhất', 'Newest first')}
            </option>
            <option value="oldest">{text('Cũ nhất', 'Oldest first')}</option>
            <option value="user">
              {text('Tên người dùng A–Z', 'User name A–Z')}
            </option>
          </ModernSelect>
          {hasFilters && (
            <button
              type="button"
              className="admin-clear-filters"
              onClick={onClearFilters}
            >
              {text('Xóa bộ lọc', 'Clear filters')}
            </button>
          )}
        </div>

        <div className="admin-workout-list">
          {filteredWorkouts.length > 0 ? (
            filteredWorkouts.map((workout) => (
              <article key={workout.id} className="admin-workout-item">
                <div className="admin-workout-avatar">
                  {workout.username.slice(0, 2).toUpperCase()}
                </div>
                <div className="admin-workout-main">
                  <div className="admin-workout-user">
                    <h3>{workout.username}</h3>
                    <span>{workout.email}</span>
                  </div>
                  <p>
                    {workout.userPrompt ||
                      text('Không có nội dung yêu cầu', 'No prompt provided')}
                  </p>
                  <div className="admin-workout-meta">
                    <span>
                      <Dumbbell size={13} />
                      {workout.equipmentFilter ||
                        text('Không xác định', 'Not specified')}
                    </span>
                    <span>
                      <Clock3 size={13} />
                      {new Date(workout.createdAt).toLocaleString(
                        language === 'vi' ? 'vi-VN' : 'en-US',
                      )}
                    </span>
                    <span
                      className={workout.rawAiJson ? 'has-result' : 'no-result'}
                    >
                      {workout.rawAiJson
                        ? text('Đã tạo thành công', 'Generated')
                        : text('Không có kết quả', 'No result')}
                    </span>
                  </div>
                </div>
                <details className="admin-workout-json">
                  <summary>{text('Xem kết quả JSON', 'View JSON result')}</summary>
                  <pre>
                    {workout.rawAiJson || text('Không có dữ liệu', 'No data')}
                  </pre>
                </details>
              </article>
            ))
          ) : (
            <div className="admin-filter-empty">
              <ClipboardList size={30} />
              <strong>{text('Không tìm thấy workout', 'No workouts found')}</strong>
              <p>
                {text(
                  'Hãy thử thay đổi từ khóa hoặc điều kiện lọc.',
                  'Try changing the search or filters.',
                )}
              </p>
              <button type="button" onClick={onClearFilters}>
                {text('Xóa bộ lọc', 'Clear filters')}
              </button>
            </div>
          )}
        </div>
      </section>
    </section>
  );
}
