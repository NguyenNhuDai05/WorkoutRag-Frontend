import { Trash2, Users } from 'lucide-react';

import type { AdminUser } from '@/features/admin/types';
import type { UserRole } from '@/features/auth/types';
import ModernSelect from '@/components/ModernSelect';
import { useLanguage } from '@/context/LanguageContext';

type UsersTableProps = {
  users: AdminUser[];
  onRoleChange: (user: AdminUser, role: UserRole) => void;
  onDelete: (user: AdminUser) => void;
};

export function UsersTable({
  users,
  onRoleChange,
  onDelete,
}: UsersTableProps) {
  const { language, text } = useLanguage();

  if (users.length === 0) {
    return (
      <div className="admin-users-empty">
        <Users size={28} />
        <strong>{text('Không tìm thấy người dùng', 'No users found')}</strong>
        <p>
          {text(
            'Hãy thử thay đổi từ khóa hoặc điều kiện lọc.',
            'Try changing the search or filters.',
          )}
        </p>
      </div>
    );
  }

  return (
    <div className="admin-table-wrap">
      <table>
        <thead>
          <tr>
            <th>{text('Người dùng', 'User')}</th>
            <th>Email</th>
            <th>{text('Cấp độ', 'Level')}</th>
            <th>{text('Vai trò', 'Role')}</th>
            <th>{text('Ngày tham gia', 'Joined')}</th>
            <th>{text('Thao tác', 'Actions')}</th>
          </tr>
        </thead>
        <tbody>
          {users.map((user) => (
            <tr key={user.id}>
              <td>
                <div className="admin-user-cell">
                  <span>{user.username.slice(0, 1).toUpperCase()}</span>
                  <strong>{user.username}</strong>
                </div>
              </td>
              <td>{user.email}</td>
              <td>
                <span
                  className={`admin-level-badge level-${user.athleticLevel.toLowerCase()}`}
                >
                  {user.athleticLevel ||
                    text('Chưa đánh giá', 'Not assessed')}
                </span>
              </td>
              <td>
                <ModernSelect
                  value={user.role}
                  onChange={(event) =>
                    onRoleChange(user, event.target.value as UserRole)
                  }
                >
                  <option value="customer">Customer</option>
                  <option value="admin">Admin</option>
                </ModernSelect>
              </td>
              <td>
                <time className="admin-joined-date">
                  {new Date(user.createdAt).toLocaleDateString(
                    language === 'vi' ? 'vi-VN' : 'en-US',
                  )}
                </time>
              </td>
              <td>
                <button
                  type="button"
                  className="icon-danger"
                  onClick={() => onDelete(user)}
                  title={text('Xóa', 'Delete')}
                >
                  <Trash2 size={17} />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
