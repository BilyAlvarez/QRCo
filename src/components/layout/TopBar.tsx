import type { Theme, View } from '../../types';
import { useLang } from '../../i18n/LanguageContext';
import Icon from '../ui/Icon';

interface Props {
  view: View;
  onView: (v: View) => void;
  theme: Theme;
  onTheme: () => void;
  onLang: () => void;
}

const THEME_ICON: Record<Theme, string> = { system: 'display', light: 'sun', dark: 'moon-stars' };
export const VIEW_ICON: Record<View, string> = { qr: 'qr-code', credentials: 'key' };

export default function TopBar({ view, onView, theme, onTheme, onLang }: Props) {
  const { t, lang } = useLang();
  return (
    <header className="topbar">
      <a className="brand" href="#qr" onClick={() => onView('qr')}>
        <i className="bi bi-qr-code brand-logo" aria-hidden="true" />
        <strong className="brand-name">{t.appName}</strong>
      </a>

      <nav className="top-nav" aria-label={t.appName}>
        {(['qr', 'credentials'] as View[]).map((v) => (
          <a
            key={v}
            href={`#${v}`}
            className={'top-nav-item' + (view === v ? ' is-active' : '')}
            aria-current={view === v ? 'page' : undefined}
            onClick={() => onView(v)}
          >
            <Icon name={VIEW_ICON[v]} size={16} />
            {t.views[v]}
          </a>
        ))}
      </nav>

      <div className="topbar-actions">
        <button type="button" className="icon-btn lang-btn" onClick={onLang} aria-label={t.changeLang} title={t.changeLang}>
          <Icon name="globe2" />
          <span>{lang.toUpperCase()}</span>
        </button>
        <button
          type="button"
          className="icon-btn"
          onClick={onTheme}
          aria-label={`${t.changeTheme}: ${t.themes[theme]}`}
          title={`${t.changeTheme}: ${t.themes[theme]}`}
        >
          <Icon name={THEME_ICON[theme]} />
        </button>
      </div>
    </header>
  );
}
