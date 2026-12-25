import { useCallback, useEffect, useState } from 'react';
import type { Prefs, Tema, Vista } from './types';
import { PREFS_KEY, clearLegacy, loadPrefs, save } from './state/storage';
import { useMediaQuery } from './state/useMediaQuery';
import { LanguageProvider } from './i18n/LanguageContext';
import { translations } from './i18n/translations';
import { ToastProvider } from './components/ui/Toast';
import TopBar from './components/layout/TopBar';
import BottomNav from './components/layout/BottomNav';
import SiteFooter from './components/layout/SiteFooter';
import QrPage, { type WifiPreset } from './components/qr/QrPage';
import CredentialsPage from './components/credentials/CredentialsPage';

const SIGUIENTE: Record<Tema, Tema> = { system: 'light', light: 'dark', dark: 'system' };

const vistaFromHash = (): Vista => (typeof location !== 'undefined' && location.hash === '#credenciales' ? 'credenciales' : 'qr');

export default function App() {
  const [prefs, setPrefs] = useState<Prefs>(loadPrefs);
  const [vista, setVista] = useState<Vista>(vistaFromHash);
  const [preset, setPreset] = useState<WifiPreset | null>(null);
  const mobile = useMediaQuery('(max-width: 719px)');

  useEffect(() => clearLegacy(), []);

  useEffect(() => {
    save(PREFS_KEY, prefs);
    const root = document.documentElement;
    root.lang = prefs.idioma;
    if (prefs.tema === 'system') root.removeAttribute('data-theme');
    else root.setAttribute('data-theme', prefs.tema);
    document.title = `${translations[prefs.idioma].appName} · ${translations[prefs.idioma].tagline}`;
  }, [prefs]);

  useEffect(() => {
    const onHash = () => {
      setVista(vistaFromHash());
      window.scrollTo?.({ top: 0 });
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const go = useCallback((v: Vista) => {
    setVista(v);
    window.scrollTo?.({ top: 0 });
  }, []);

  const toWifi = (clave: string) => {
    setPreset((p) => ({ clave: clave.slice(0, 63), n: (p?.n ?? 0) + 1 }));
    history.replaceState(null, '', '#qr');
    go('qr');
  };

  return (
    <LanguageProvider idioma={prefs.idioma}>
      <ToastProvider>
        <a className="skip-link" href="#contenido">
          {translations[prefs.idioma].skip}
        </a>
        <div className="app">
          <TopBar
            vista={vista}
            onVista={go}
            tema={prefs.tema}
            onTema={() => setPrefs((p) => ({ ...p, tema: SIGUIENTE[p.tema] }))}
            onIdioma={() => setPrefs((p) => ({ ...p, idioma: p.idioma === 'es' ? 'en' : 'es' }))}
          />
          <main id="contenido" className="main" tabIndex={-1}>
            <div hidden={vista !== 'qr'}>
              <QrPage preset={preset} />
            </div>
            <div hidden={vista !== 'credenciales'}>
              <CredentialsPage onWifi={toWifi} />
            </div>
          </main>
          <SiteFooter />
          {mobile && <BottomNav vista={vista} onVista={go} />}
        </div>
      </ToastProvider>
    </LanguageProvider>
  );
}
