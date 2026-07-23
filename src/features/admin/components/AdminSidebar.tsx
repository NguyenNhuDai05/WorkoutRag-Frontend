import type { LucideIcon } from 'lucide-react';
import { Activity, LogOut, Settings } from 'lucide-react';
import { Link } from 'react-router-dom';

import { useLanguage } from '@/context/LanguageContext';
import type { AdminTab } from '@/features/admin/model/adminModel';

export type AdminNavigationItem = [
  value: AdminTab,
  label: string,
  icon: LucideIcon,
];

type AdminSidebarProps = {
  activeTab: AdminTab;
  items: AdminNavigationItem[];
  counts: Partial<Record<AdminTab, number>>;
  onTabChange: (tab: AdminTab) => void;
  onOpenSettings: () => void;
  onLogout: () => void;
};

export function AdminSidebar({
  activeTab,
  items,
  counts,
  onTabChange,
  onOpenSettings,
  onLogout,
}: AdminSidebarProps) {
  const { text } = useLanguage();

  return (
    <aside className="admin-sidebar">
      <Link to="/admin" className="admin-brand">
        <Activity size={27} />
        <div>
          <strong>WorkoutRag</strong>
          <small>Admin Console</small>
        </div>
      </Link>

      <p className="admin-sidebar-label">{text('QUẢN LÝ', 'MANAGEMENT')}</p>
      <nav className="admin-side-nav">
        {items.map(([value, label, Icon]) => (
          <button
            type="button"
            key={value}
            className={activeTab === value ? 'active' : ''}
            onClick={() => onTabChange(value)}
          >
            <Icon size={19} />
            <span>{label}</span>
            {counts[value] !== undefined && <small>{counts[value]}</small>}
          </button>
        ))}
      </nav>

      <div className="admin-sidebar-footer">
        <button type="button" onClick={onOpenSettings}>
          <Settings size={19} />
          <span>{text('Cài đặt', 'Settings')}</span>
        </button>
        <button type="button" className="admin-logout" onClick={onLogout}>
          <LogOut size={19} />
          <span>{text('Đăng xuất', 'Log out')}</span>
        </button>
      </div>
    </aside>
  );
}

