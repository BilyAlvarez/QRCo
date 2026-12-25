import { useEffect, useMemo, useState } from 'react';
import type { PasswordOptions } from '../../types';
import { MAX_LENGTH, MIN_LENGTH, cryptoRng, entropyBits, generatePassword, strength } from '../../credentials/password';
import { usernameSuggestions } from '../../credentials/username';
import { PASSWORD_KEY, loadPasswordOptions, save } from '../../state/storage';
import { copyText } from '../../utils/files';
import { useLang } from '../../i18n/LanguageContext';
import { useToast } from '../ui/Toast';
import Field from '../ui/Field';
import Icon from '../ui/Icon';
import { useMediaQuery } from '../../state/useMediaQuery';

const LEVELS = ['weak', 'fair', 'strong', 'veryStrong'] as const;
const TOGGLES = ['upper', 'lower', 'digits', 'symbols'] as const;

export default function CredentialsPage({ onWifi }: { onWifi: (password: string) => void }) {
  const { t } = useLang();
  const c = t.cred;
  const toast = useToast();
  const [name, setName] = useState('');
  const [suffix, setSuffix] = useState('');
  const [opts, setOpts] = useState<PasswordOptions>(loadPasswordOptions);
  const [password, setPassword] = useState(() => generatePassword(opts));
  const [visible, setVisible] = useState(true);
  const [tab, setTab] = useState<'user' | 'pass'>('pass');
  const narrow = useMediaQuery('(max-width: 959px)');
  const TABS = [
    { id: 'pass' as const, label: c.password, icon: 'key' },
    { id: 'user' as const, label: c.user, icon: 'person' },
  ];

  useEffect(() => {
    save(PASSWORD_KEY, opts);
    setPassword(generatePassword(opts));
  }, [opts]);

  const suggestions = useMemo(() => usernameSuggestions(name, suffix), [name, suffix]);
  const bits = entropyBits(opts);
  const level = strength(bits);

  const copy = async (text: string) => {
    const ok = await copyText(text);
    toast(ok ? `${c.copied}: ${text === password ? '••••••••' : text}` : c.copyError, ok ? 'success' : 'error');
  };

  const toggle = (key: (typeof TOGGLES)[number]) => {
    const active = TOGGLES.filter((k) => opts[k]);
    if (opts[key] && active.length === 1) return;
    setOpts({ ...opts, [key]: !opts[key] });
  };

  return (
    <div className="page">
      <header className="page-head">
        <h1>{c.title}</h1>
        <p>{c.subtitle}</p>
      </header>
      {narrow && (
        <div className="tabs cred-tabs" role="tablist" aria-label={c.title}>
          {TABS.map((x) => (
            <button
              key={x.id}
              id={`cred-tab-${x.id}`}
              type="button"
              role="tab"
              aria-selected={tab === x.id}
              className={'tab' + (tab === x.id ? ' is-active' : '')}
              onClick={() => setTab(x.id)}
            >
              <Icon name={x.icon} size={16} />
              {x.label}
            </button>
          ))}
        </div>
      )}
      <div className="cred-layout">
        <section className="panel" aria-labelledby="cred-user" hidden={narrow && tab !== 'user'}>
          <h2 className="panel-title" id="cred-user">
            <Icon name="person" />
            {c.user}
          </h2>
          <Field label={c.name} value={name} onChange={setName} placeholder={c.namePh} maxLength={80} autoComplete="name" wide />
          <label className="check">
            <input type="checkbox" checked={!!suffix} onChange={(e) => setSuffix(e.target.checked ? String(10 + cryptoRng(90)) : '')} />
            <span>{c.suffix}</span>
          </label>
          <div className="field">
            <span className="field-label">{c.suggestions}</span>
            {suggestions.length ? (
              <>
                <ul className="suggestions">
                  {suggestions.map((s) => (
                    <li key={s}>
                      <button type="button" className="suggestion" onClick={() => copy(s)}>
                        <code>{s}</code>
                        <Icon name="copy" size={14} />
                      </button>
                    </li>
                  ))}
                </ul>
                <small className="field-hint">{c.copyHint}</small>
              </>
            ) : (
              <p className="muted">{c.emptyUser}</p>
            )}
          </div>
        </section>

        <section className="panel" aria-labelledby="cred-pass" hidden={narrow && tab !== 'pass'}>
          <h2 className="panel-title" id="cred-pass">
            <Icon name="key" />
            {c.password}
          </h2>
          <div className="password-box">
            <output className="password-value" aria-live="polite" aria-label={c.password}>
              {visible ? password : '•'.repeat(password.length)}
            </output>
            <div className="password-actions">
              <button
                type="button"
                className="icon-btn"
                onClick={() => setVisible((v) => !v)}
                aria-label={visible ? c.hide : c.show}
                title={visible ? c.hide : c.show}
              >
                <Icon name={visible ? 'eye-slash' : 'eye'} />
              </button>
              <button type="button" className="icon-btn" onClick={() => setPassword(generatePassword(opts))} aria-label={c.regenerate} title={c.regenerate}>
                <Icon name="arrow-repeat" />
              </button>
              <button type="button" className="btn btn-primary btn-sm" onClick={() => copy(password)}>
                <Icon name="copy" size={14} />
                {c.copy}
              </button>
            </div>
          </div>

          <div className={`strength strength-${level}`}>
            <div className="strength-bar" aria-hidden="true">
              {LEVELS.map((l, i) => (
                <span key={l} className={i <= LEVELS.indexOf(level) ? 'is-on' : ''} />
              ))}
            </div>
            <span>
              <strong>{c.strength[level]}</strong> · {bits} {c.bits}
            </span>
          </div>

          <div className="field">
            <label className="field-label" htmlFor="pwd-length">
              {c.length}: {opts.length}
            </label>
            <input
              id="pwd-length"
              type="range"
              min={MIN_LENGTH}
              max={MAX_LENGTH}
              value={opts.length}
              onChange={(e) => setOpts({ ...opts, length: Number(e.target.value) })}
            />
          </div>

          <div className="check-grid">
            {TOGGLES.map((k) => (
              <label key={k} className="check">
                <input type="checkbox" checked={opts[k]} onChange={() => toggle(k)} />
                <span>{c[k]}</span>
              </label>
            ))}
            <label className="check check-wide">
              <input type="checkbox" checked={opts.noAmbiguous} onChange={() => setOpts({ ...opts, noAmbiguous: !opts.noAmbiguous })} />
              <span>{c.noAmbiguous}</span>
            </label>
          </div>

          <p className="notice notice-info">
            <Icon name="shield-lock" size={16} />
            {c.privacy}
          </p>

          <button type="button" className="btn btn-secondary" onClick={() => onWifi(password)}>
            <Icon name="wifi" size={16} />
            {c.wifiQr}
          </button>
        </section>
      </div>
    </div>
  );
}
