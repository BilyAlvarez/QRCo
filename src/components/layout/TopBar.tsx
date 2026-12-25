import type { Tema, Vista } from '../../types';
import { useLang } from '../../i18n/LanguageContext';
import Icon from '../ui/Icon';

interface Props {
  vista: Vista;
  onVista: (v: Vista) => void;
  tema: Tema;
  onTema: () => void;
  onIdioma: () => void;
}

const TEMA_ICON: Record<Tema, string> = { system: 'display', light: 'sun', dark: 'moon-stars' };
export const VISTA_ICON: Record<Vista, string> = { qr: 'qr-code', credenciales: 'key' };

export default function TopBar({ vista, onVista, tema, onTema, onIdioma }: Props) {
  const { t, idioma } = useLang();
  return (
    <header className="topbar">
      <a className="brand" href="#qr" onClick={() => onVista('qr')}>
        <i className="bi bi-qr-code brand-logo" aria-hidden="true" />
        <strong className="brand-name">{t.appName}</strong>
      </a>

      <nav className="top-nav" aria-label={t.appName}>
        {(['qr', 'credenciales'] as Vista[]).map((v) => (
          <a
            key={v}
            href={`#${v}`}
            className={'top-nav-item' + (vista === v ? ' is-active' : '')}
            aria-current={vista === v ? 'page' : undefined}
            onClick={() => onVista(v)}
          >
            <Icon name={VISTA_ICON[v]} size={16} />
            {t.views[v]}
          </a>
        ))}
      </nav>

      <div className="topbar-actions">
        <button type="button" className="icon-btn lang-btn" onClick={onIdioma} aria-label={t.lang} title={t.lang}>
          <Icon name="globe2" />
          <span>{idioma.toUpperCase()}</span>
        </button>
        <button type="button" className="icon-btn" onClick={onTema} aria-label={`${t.theme}: ${t.themes[tema]}`} title={`${t.theme}: ${t.themes[tema]}`}>
          <Icon name={TEMA_ICON[tema]} />
        </button>
      </div>
    </header>
  );
}
