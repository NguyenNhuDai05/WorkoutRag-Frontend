import { Clock3, Shield, UserPlus, Users } from 'lucide-react';

import { useLanguage } from '@/context/LanguageContext';

export type UserSummary = {
  total: number;
  customers: number;
  admins: number;
  recent: number;
};

type UserSummaryCardsProps = {
  summary: UserSummary;
};

export function UserSummaryCards({ summary }: UserSummaryCardsProps) {
  const { text } = useLanguage();

  return (
    <div className="admin-user-summary">
      <div>
        <span>
          <Users size={17} />
        </span>
        <small>{text('Tổng người dùng', 'Total users')}</small>
        <strong>{summary.total}</strong>
      </div>
      <div>
        <span>
          <UserPlus size={17} />
        </span>
        <small>{text('Khách hàng', 'Customers')}</small>
        <strong>{summary.customers}</strong>
      </div>
      <div>
        <span>
          <Shield size={17} />
        </span>
        <small>Admin</small>
        <strong>{summary.admins}</strong>
      </div>
      <div>
        <span>
          <Clock3 size={17} />
        </span>
        <small>{text('Mới trong 30 ngày', 'New in 30 days')}</small>
        <strong>{summary.recent}</strong>
      </div>
    </div>
  );
}

