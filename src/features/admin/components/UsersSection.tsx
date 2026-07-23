import type { AdminUser } from '@/features/admin/types';
import type { UserRole } from '@/features/auth/types';
import ModernSelect from '@/components/ModernSelect';
import { useLanguage } from '@/context/LanguageContext';
import type { UserSort } from '@/features/admin/model/adminModel';

import {
  UserSummaryCards,
  type UserSummary,
} from './UserSummaryCards';
import { UsersTable } from './UsersTable';

type UsersSectionProps = {
  users: AdminUser[];
  filteredUsers: AdminUser[];
  summary: UserSummary;
  levels: string[];
  search: string;
  roleFilter: string;
  levelFilter: string;
  sort: UserSort;
  onSearchChange: (value: string) => void;
  onRoleFilterChange: (value: string) => void;
  onLevelFilterChange: (value: string) => void;
  onSortChange: (value: UserSort) => void;
  onClearFilters: () => void;
  onRoleChange: (user: AdminUser, role: UserRole) => void;
  onDelete: (user: AdminUser) => void;
};

export function UsersSection({
  users,
  filteredUsers,
  summary,
  levels,
  search,
  roleFilter,
  levelFilter,
  sort,
  onSearchChange,
  onRoleFilterChange,
  onLevelFilterChange,
  onSortChange,
  onClearFilters,
  onRoleChange,
  onDelete,
}: UsersSectionProps) {
  const { text } = useLanguage();
  const hasFilters =
    Boolean(search || roleFilter || levelFilter) || sort !== 'newest';

  return (
    <section className="admin-users-layout">
      <UserSummaryCards summary={summary} />

      <section className="admin-panel admin-users-panel">
        <div className="admin-toolbar">
          <div>
            <h2>{text('Danh sách người dùng', 'User directory')}</h2>
            <small>
              {filteredUsers.length}/{users.length}{' '}
              {text('tài khoản', 'accounts')}
            </small>
          </div>
          <input
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder={text(
              'Tìm username hoặc email',
              'Search username or email',
            )}
          />
        </div>

        <div className="admin-user-filters">
          <ModernSelect
            value={roleFilter}
            onChange={(event) => onRoleFilterChange(event.target.value)}
            aria-label={text('Lọc theo vai trò', 'Filter by role')}
          >
            <option value="">{text('Tất cả vai trò', 'All roles')}</option>
            <option value="customer">Customer</option>
            <option value="admin">Admin</option>
          </ModernSelect>

          <ModernSelect
            value={levelFilter}
            onChange={(event) => onLevelFilterChange(event.target.value)}
            aria-label={text('Lọc theo trình độ', 'Filter by level')}
          >
            <option value="">{text('Tất cả trình độ', 'All levels')}</option>
            {levels.map((level) => (
              <option value={level} key={level}>
                {level}
              </option>
            ))}
          </ModernSelect>

          <ModernSelect
            value={sort}
            onChange={(event) => onSortChange(event.target.value as UserSort)}
            aria-label={text('Sắp xếp người dùng', 'Sort users')}
          >
            <option value="newest">{text('Mới nhất', 'Newest')}</option>
            <option value="oldest">{text('Cũ nhất', 'Oldest')}</option>
            <option value="name">{text('Tên A–Z', 'Name A–Z')}</option>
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

        <UsersTable
          users={filteredUsers}
          onRoleChange={onRoleChange}
          onDelete={onDelete}
        />
      </section>
    </section>
  );
}
