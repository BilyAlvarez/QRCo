import { useCallback, useEffect, useState } from 'react';
import type { Prefs, Theme, View } from './types';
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

const SIGUIENTE: Record<Theme, Theme> = { system: 'light', light: 'dark', dark: 'system' };

const viewFromHash = (): View => (typeof location !== 'undefined' && location.hash === '#credentials' ? 'credentials' : 'qr');

export default function App() {
  const [prefs, setPrefs] = useState<Prefs>(loadPrefs);
  const [view, setView] = useState<View>(viewFromHash);
  const [preset, setPreset] = useState<WifiPreset | null>(null);
  const mobile = useMediaQuery('(max-width: 719px)');

  useEffect(() => clearLegacy(), []);

  useEffect(() => {
    save(PREFS_KEY, prefs);
    const root = document.documentElement;
    root.lang = prefs.lang;
    if (prefs.theme === 'system') root.removeAttribute('data-theme');
    else root.setAttribute('data-theme', prefs.theme);
    document.title = `${translations[prefs.lang].appName} · ${translations[prefs.lang].tagline}`;
  }, [prefs]);

  useEffect(() => {
    const onHash = () => {
      setView(viewFromHash());
      window.scrollTo?.({ top: 0 });
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const go = useCallback((v: View) => {
    setView(v);
    window.scrollTo?.({ top: 0 });
  }, []);

  const toWifi = (password: string) => {
    setPreset((p) => ({ password: password.slice(0, 63), n: (p?.n ?? 0) + 1 }));
    history.replaceState(null, '', '#qr');
    go('qr');
  };

  return (
    <LanguageProvider lang={prefs.lang}>
      <ToastProvider>
        <a className="skip-link" href="#main-content">
          {translations[prefs.lang].skip}
        </a>
        <div className="app">
          <TopBar
            view={view}
            onView={go}
            theme={prefs.theme}
            onTheme={() => setPrefs((p) => ({ ...p, theme: SIGUIENTE[p.theme] }))}
            onLang={() => setPrefs((p) => ({ ...p, lang: p.lang === 'es' ? 'en' : 'es' }))}
          />
          <main id="main-content" className="main" tabIndex={-1}>
            <div hidden={view !== 'qr'}>
              <QrPage preset={preset} />
            </div>
            <div hidden={view !== 'credentials'}>
              <CredentialsPage onWifi={toWifi} />
            </div>
          </main>
          <SiteFooter />
          {mobile && <BottomNav view={view} onView={go} />}
        </div>
      </ToastProvider>
    </LanguageProvider>
  );
}
