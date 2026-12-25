import type { View } from '../../types';
import { useLang } from '../../i18n/LanguageContext';
import Icon from '../ui/Icon';
import { VIEW_ICON } from './TopBar';

export default function BottomNav({ view, onView }: { view: View; onView: (v: View) => void }) {
  const { t } = useLang();
  return (
    <nav className="bottom-nav" aria-label={t.appName}>
      {(['qr', 'credentials'] as View[]).map((v) => (
        <a
          key={v}
          href={`#${v}`}
          className={'bottom-nav-item' + (view === v ? ' is-active' : '')}
          aria-current={view === v ? 'page' : undefined}
          onClick={() => onView(v)}
        >
          <Icon name={VIEW_ICON[v]} size={20} />
          <span>{t.views[v]}</span>
        </a>
      ))}
    </nav>
  );
}
