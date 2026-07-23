import { Activity, ArrowLeft, Check, Globe2, Moon, Sun } from 'lucide-react';
import { Link } from 'react-router-dom';

import { useAuth } from '@/context/AuthContext';
import { useLanguage, type Language } from '@/context/LanguageContext';
import { useTheme, type Theme } from '@/context/ThemeContext';

import './SettingsPage.css';

const languageOptions: Array<{
  value: Language;
  label: string;
  description: string;
}> = [
  {
    value: 'vi',
    label: 'Tiếng Việt',
    description: 'Hiển thị giao diện bằng tiếng Việt',
  },
  {
    value: 'en',
    label: 'English',
    description: 'Display the interface in English',
  },
];

const themeOptions: Array<{ value: Theme; icon: typeof Moon }> = [
  { value: 'dark', icon: Moon },
  { value: 'light', icon: Sun },
];

export default function SettingsPage() {
  const { language, setLanguage, text } = useLanguage();
  const { theme, setTheme } = useTheme();
  const { role } = useAuth();
  const backPath = role === 'admin' ? '/admin' : '/dashboard';
  const backLabel =
    role === 'admin'
      ? text('Quay lại trang quản trị', 'Back to admin')
      : text('Quay lại bảng điều khiển', 'Back to dashboard');

  return (
    <div className="settings-page">
      <div className="settings-orb settings-orb-left" />
      <div className="settings-orb settings-orb-right" />

      <main className="settings-container animate-fade-in">
        <Link to={backPath} className="settings-back">
          <ArrowLeft size={18} /> {backLabel}
        </Link>

        <div className="settings-brand">
          <Activity className="brand-icon" size={28} />
          <span className="text-gradient">WorkoutRag</span>
        </div>

        <section className="settings-card glass-panel">
          <header className="settings-header">
            <div className="settings-icon">
              <Globe2 size={24} />
            </div>
            <div>
              <h1>{text('Cài đặt', 'Settings')}</h1>
              <p>
                {text(
                  'Tùy chỉnh ngôn ngữ hiển thị của ứng dụng.',
                  'Customize the display language of the application.',
                )}
              </p>
            </div>
          </header>

          <div className="language-section">
            <h2>{text('Ngôn ngữ', 'Language')}</h2>
            <p>
              {text(
                'Thay đổi sẽ được áp dụng ngay và ghi nhớ cho lần truy cập sau.',
                'Changes apply immediately and are remembered for your next visit.',
              )}
            </p>

            <div
              className="language-options"
              role="radiogroup"
              aria-label={text('Chọn ngôn ngữ', 'Choose language')}
            >
              {languageOptions.map((option) => {
                const selected = language === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    className={`language-option ${selected ? 'selected' : ''}`}
                    onClick={() => setLanguage(option.value)}
                  >
                    <span className="language-code">
                      {option.value.toUpperCase()}
                    </span>
                    <span className="language-copy">
                      <strong>{option.label}</strong>
                      <small>{option.description}</small>
                    </span>
                    <span className="language-check">
                      {selected && <Check size={18} />}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="appearance-section">
            <h2>{text('Giao diện', 'Appearance')}</h2>
            <p>
              {text(
                'Chọn chế độ nền phù hợp với môi trường sử dụng.',
                'Choose a theme that suits your environment.',
              )}
            </p>

            <div
              className="theme-options"
              role="radiogroup"
              aria-label={text('Chọn giao diện', 'Choose appearance')}
            >
              {themeOptions.map((option) => {
                const selected = theme === option.value;
                const Icon = option.icon;
                const isDark = option.value === 'dark';

                return (
                  <button
                    key={option.value}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    className={`theme-option ${selected ? 'selected' : ''}`}
                    onClick={() => setTheme(option.value)}
                  >
                    <Icon size={22} />
                    <span>
                      <strong>
                        {isDark ? text('Tối', 'Dark') : text('Sáng', 'Light')}
                      </strong>
                      <small>
                        {isDark
                          ? text(
                              'Nền đen, phù hợp khi sử dụng ban đêm',
                              'Dark background for low-light use',
                            )
                          : text(
                              'Nền trắng, rõ ràng khi sử dụng ban ngày',
                              'Light background for daytime use',
                            )}
                      </small>
                    </span>
                    <span className="language-check">
                      {selected && <Check size={18} />}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
