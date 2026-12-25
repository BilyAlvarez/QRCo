import { createContext, useContext, useMemo, type ReactNode } from 'react';
import type { Idioma } from '../types';
import { translations, type Dict } from './translations';

interface LanguageContextValue {
  idioma: Idioma;
  t: Dict;
}

const LanguageContext = createContext<LanguageContextValue>({ idioma: 'es', t: translations.es });

export function LanguageProvider({ idioma = 'es', children }: { idioma?: Idioma; children: ReactNode }) {
  const value = useMemo(() => ({ idioma, t: translations[idioma] }), [idioma]);
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLang() {
  return useContext(LanguageContext);
}
