import type { Vista } from '../../types';
import { useLang } from '../../i18n/LanguageContext';
import Icon from '../ui/Icon';
import { VISTA_ICON } from './TopBar';

export default function BottomNav({ vista, onVista }: { vista: Vista; onVista: (v: Vista) => void }) {
  const { t } = useLang();
  return (
    <nav className="bottom-nav" aria-label={t.appName}>
      {(['qr', 'credenciales'] as Vista[]).map((v) => (
        <a
          key={v}
          href={`#${v}`}
          className={'bottom-nav-item' + (vista === v ? ' is-active' : '')}
          aria-current={vista === v ? 'page' : undefined}
          onClick={() => onVista(v)}
        >
          <Icon name={VISTA_ICON[v]} size={20} />
          <span>{t.views[v]}</span>
        </a>
      ))}
    </nav>
  );
}
