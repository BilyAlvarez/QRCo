import { useId, useState, type ReactNode } from 'react';
import Icon from './Icon';
import { useLang } from '../../i18n/LanguageContext';

interface Props {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: 'text' | 'url' | 'email' | 'tel' | 'password';
  placeholder?: string;
  hint?: string;
  error?: string | null;
  required?: boolean;
  textarea?: boolean;
  rows?: number;
  maxLength?: number;
  options?: { value: string; label: string }[];
  wide?: boolean;
  mono?: boolean;
  inputMode?: 'text' | 'tel' | 'email' | 'url' | 'numeric';
  autoComplete?: string;
  end?: ReactNode;
}

export default function Field(p: Props) {
  const { t } = useLang();
  const id = useId();
  const [reveal, setReveal] = useState(false);
  const describedBy = [p.error ? `${id}-err` : '', p.hint ? `${id}-hint` : ''].filter(Boolean).join(' ') || undefined;
  const common = {
    id,
    value: p.value,
    placeholder: p.placeholder,
    maxLength: p.maxLength,
    required: p.required,
    'aria-invalid': p.error ? true : undefined,
    'aria-describedby': describedBy,
    className: 'input' + (p.mono ? ' input-mono' : ''),
  };

  return (
    <div className={'field' + (p.wide ? ' field-wide' : '') + (p.error ? ' has-error' : '')}>
      <label htmlFor={id} className="field-label">
        {p.label}
        {p.required && (
          <span className="req" aria-hidden="true">
            *
          </span>
        )}
      </label>
      {p.options ? (
        <select {...common} onChange={(e) => p.onChange(e.target.value)}>
          {p.options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      ) : p.textarea ? (
        <textarea {...common} rows={p.rows ?? 3} onChange={(e) => p.onChange(e.target.value)} />
      ) : (
        <div className="input-wrap">
          <input
            {...common}
            type={p.type === 'password' && reveal ? 'text' : (p.type ?? 'text')}
            inputMode={p.inputMode}
            autoComplete={p.autoComplete ?? 'off'}
            spellCheck={p.type === 'password' ? false : undefined}
            onChange={(e) => p.onChange(e.target.value)}
          />
          {p.type === 'password' && (
            <button
              type="button"
              className="icon-btn input-end"
              onClick={() => setReveal((r) => !r)}
              aria-label={reveal ? t.qr.hide : t.qr.show}
              title={reveal ? t.qr.hide : t.qr.show}
            >
              <Icon name={reveal ? 'eye-slash' : 'eye'} />
            </button>
          )}
          {p.end}
        </div>
      )}
      {p.hint && !p.error && (
        <small id={`${id}-hint`} className="field-hint">
          {p.hint}
        </small>
      )}
      {p.error && (
        <small id={`${id}-err`} className="field-error">
          {p.error}
        </small>
      )}
    </div>
  );
}
