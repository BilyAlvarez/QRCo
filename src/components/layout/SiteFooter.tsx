import { useLang } from '../../i18n/LanguageContext';

const REPO = 'https://github.com/BilyAlvarez/QRCo';

export default function SiteFooter() {
  const { t } = useLang();
  return (
    <footer className="site-footer">
      <span className="site-footer-privacy" title={t.footer}>
        <i className="bi bi-qr-code site-footer-logo" aria-hidden="true" />
        <span className="site-footer-text">{t.footer}</span>
      </span>
      <a href={REPO} target="_blank" rel="noopener noreferrer" aria-label={t.footerSource}>
        <i className="bi bi-github" aria-hidden="true" />
        <span className="site-footer-label">{t.footerSource}</span>
      </a>
      <span className="site-footer-copy">
        © {new Date().getFullYear()} {t.appName}
      </span>
    </footer>
  );
}
