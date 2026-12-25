import { useState } from 'react';
import { useLang } from '../../i18n/LanguageContext';
import Icon from '../ui/Icon';

export const SIZES = [256, 512, 1024, 2048];

interface Props {
  svg: string | null;
  status: 'empty' | 'tooLong' | 'invalid' | 'ok';
  chars: number;
  onPng: (size: number) => void;
  onSvg: () => void;
  onCopy: (size: number) => void;
}

export default function QrPreview({ svg, status, chars, onPng, onSvg, onCopy }: Props) {
  const { t } = useLang();
  const q = t.qr;
  const [size, setSize] = useState(1024);

  return (
    <section className="panel preview-panel" aria-labelledby="qr-preview">
      <h2 className="panel-title" id="qr-preview">
        <Icon name="eye" />
        {q.preview}
      </h2>
      <div className={'qr-stage' + (svg ? ' has-code' : '')}>
        {svg ? (
          <div className="qr-image" role="img" aria-label={q.preview} dangerouslySetInnerHTML={{ __html: svg }} />
        ) : (
          <p className="qr-empty">
            <Icon name={status === 'tooLong' ? 'exclamation-triangle' : 'qr-code'} size={40} />
            <span>{status === 'tooLong' ? q.tooLong : q.empty}</span>
          </p>
        )}
      </div>
      <p className="qr-meta">
        {chars} {q.chars}
      </p>
      <div className="field">
        <label className="field-label" htmlFor="qr-size">
          {q.size}
        </label>
        <select id="qr-size" className="input" value={size} onChange={(e) => setSize(Number(e.target.value))}>
          {SIZES.map((s) => (
            <option key={s} value={s}>
              {s} × {s} px
            </option>
          ))}
        </select>
      </div>
      <div className="preview-actions">
        <button type="button" className="btn btn-primary" onClick={() => onPng(size)}>
          <Icon name="download" size={16} />
          {q.png}
        </button>
        <button type="button" className="btn btn-secondary" onClick={onSvg}>
          <Icon name="filetype-svg" size={16} />
          {q.svg}
        </button>
        <button type="button" className="btn btn-secondary" onClick={() => onCopy(size)}>
          <Icon name="clipboard" size={16} />
          {q.copy}
        </button>
      </div>
    </section>
  );
}
