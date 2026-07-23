import { Link } from 'react-router-dom';

import { useLanguage } from '@/context/LanguageContext';

type AdminTopbarProps = {
  title: string | undefined;
  onRefresh: () => void;
};

export function AdminTopbar({ title, onRefresh }: AdminTopbarProps) {
  const { text } = useLanguage();

  return (
    <header className="admin-topbar">
      <div>
        <p className="admin-kicker">
          {text('KHU VỰC QUẢN TRỊ', 'ADMIN AREA')}
        </p>
        <h1>{title}</h1>
      </div>
      <div className="admin-topbar-actions">
        <button type="button" className="btn-secondary" onClick={onRefresh}>
          {text('Làm mới', 'Refresh')}
        </button>
        <Link to="/dashboard" className="btn-secondary">
          {text('Về dashboard', 'Back to dashboard')}
        </Link>
      </div>
    </header>
  );
}
