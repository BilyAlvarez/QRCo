import type { QrFields, QrType } from '../../types';
import { QR_FIELDS, QR_TYPES } from '../../qr/fields';
import type { FieldError } from '../../qr/payload';
import { maskEmail, maskPhone, maskUrl } from '../../utils/masks';
import { useLang } from '../../i18n/LanguageContext';
import Field from '../ui/Field';
import Icon from '../ui/Icon';

export const TYPE_ICON: Record<QrType, string> = {
  url: 'link-45deg',
  text: 'fonts',
  wifi: 'wifi',
  email: 'envelope',
  phone: 'telephone',
  sms: 'chat-dots',
  whatsapp: 'whatsapp',
  contact: 'person-vcard',
};

const MASKS: Partial<Record<string, (v: string) => string>> = { tel: maskPhone, email: maskEmail, url: maskUrl };

export function QrTypePicker({ qrType, onQrType }: { qrType: QrType; onQrType: (t: QrType) => void }) {
  const { t } = useLang();
  const q = t.qr;
  return (
    <section className="panel" aria-labelledby="qr-type">
      <h2 className="panel-title" id="qr-type">
        <Icon name="grid" />
        {q.typeLabel}
      </h2>
      <div className="type-grid" role="radiogroup" aria-labelledby="qr-type">
        {QR_TYPES.map((id) => (
          <button
            key={id}
            type="button"
            role="radio"
            aria-checked={qrType === id}
            className={'type-chip' + (qrType === id ? ' is-active' : '')}
            onClick={() => onQrType(id)}
          >
            <Icon name={TYPE_ICON[id]} size={20} />
            <span>{q.types[id]}</span>
          </button>
        ))}
      </div>
    </section>
  );
}

interface Props {
  qrType: QrType;
  fields: QrFields;
  onField: (key: string, value: string) => void;
  errors: Record<string, FieldError>;
  touched: Record<string, boolean>;
  showErrors: boolean;
}

export default function QrContent({ qrType, fields, onField, errors, touched, showErrors }: Props) {
  const { t } = useLang();
  const q = t.qr;
  const specs = QR_FIELDS[qrType].filter((s) => !(qrType === 'wifi' && s.key === 'password' && fields.security === 'nopass'));

  return (
    <section className="panel" aria-labelledby="qr-content">
      <h2 className="panel-title" id="qr-content">
        <Icon name={TYPE_ICON[qrType]} />
        {q.content}
      </h2>
      <div className="grid-fields">
        {specs.map((s) => {
          const err = errors[s.key];
          const visible = err && (touched[s.key] || showErrors);
          if (s.kind === 'checkbox') {
            return (
              <label key={s.key} className="check field-wide">
                <input type="checkbox" checked={fields[s.key] === 'true'} onChange={(e) => onField(s.key, e.target.checked ? 'true' : '')} />
                <span>{q.fields[s.key]}</span>
              </label>
            );
          }
          const mask = MASKS[s.kind];
          return (
            <Field
              key={`${qrType}-${s.key}`}
              label={q.fields[s.key]}
              value={fields[s.key] ?? ''}
              onChange={(v) => onField(s.key, mask ? mask(v) : v)}
              type={s.kind === 'textarea' || s.kind === 'select' ? undefined : s.kind === 'text' ? 'text' : s.kind}
              textarea={s.kind === 'textarea'}
              options={s.options?.map((o) => ({ value: o, label: q.security[o] ?? o }))}
              placeholder={q.ph[s.key]}
              hint={q.hints[s.key]}
              error={visible ? q.errors[err] : null}
              required={s.required || (s.key === 'password' && fields.security !== 'nopass')}
              maxLength={s.max}
              wide={s.wide}
              inputMode={s.kind === 'tel' ? 'tel' : s.kind === 'email' ? 'email' : s.kind === 'url' ? 'url' : undefined}
            />
          );
        })}
      </div>
    </section>
  );
}
