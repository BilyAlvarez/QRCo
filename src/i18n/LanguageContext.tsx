import { createContext, useContext, useMemo, type ReactNode } from 'react';
import type { Lang } from '../types';
import { translations, type Dict } from './translations';

interface LanguageContextValue {
  lang: Lang;
  t: Dict;
}

const LanguageContext = createContext<LanguageContextValue>({ lang: 'en', t: translations.en });

export function LanguageProvider({ lang = 'en', children }: { lang?: Lang; children: ReactNode }) {
  const value = useMemo(() => ({ lang, t: translations[lang] }), [lang]);
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLang() {
  return useContext(LanguageContext);
}
