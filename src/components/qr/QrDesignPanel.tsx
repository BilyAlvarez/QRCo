import { useRef } from 'react';
import type { Ecc, Modulo, QrDesign } from '../../types';
import { scanIssue } from '../../utils/contrast';
import { useLang } from '../../i18n/LanguageContext';
import Icon from '../ui/Icon';

interface Props {
  design: QrDesign;
  onChange: (d: QrDesign) => void;
  logo: string | null;
  onLogo: (file: File | null) => void;
  onReset: () => void;
}

const MODULOS: Modulo[] = ['cuadrado', 'redondeado', 'puntos'];
const ECCS: Ecc[] = ['L', 'M', 'Q', 'H'];
const MODULO_ICON: Record<Modulo, string> = { cuadrado: 'square-fill', redondeado: 'app', puntos: 'circle-fill' };

export default function QrDesignPanel({ design, onChange, logo, onLogo, onReset }: Props) {
  const { t } = useLang();
  const q = t.qr;
  const file = useRef<HTMLInputElement>(null);
  const set = (patch: Partial<QrDesign>) => onChange({ ...design, ...patch });
  const issue = scanIssue(design.fg, design.bg);

  return (
    <section className="panel" aria-labelledby="qr-design">
      <div className="panel-head">
        <h2 className="panel-title" id="qr-design">
          <Icon name="palette" />
          {q.design}
        </h2>
        <button type="button" className="btn btn-ghost btn-sm" onClick={onReset}>
          <Icon name="arrow-counterclockwise" size={14} />
          {q.reset}
        </button>
      </div>

      <div className="color-row">
        <label className="color-field">
          <input type="color" value={design.fg} onChange={(e) => set({ fg: e.target.value })} aria-label={q.fg} />
          <span>
            <strong>{q.fg}</strong>
            <code>{design.fg.toUpperCase()}</code>
          </span>
        </label>
        <button type="button" className="icon-btn swap-btn" onClick={() => set({ fg: design.bg, bg: design.fg })} aria-label={q.swap} title={q.swap}>
          <Icon name="arrow-left-right" />
        </button>
        <label className="color-field">
          <input type="color" value={design.bg} onChange={(e) => set({ bg: e.target.value })} aria-label={q.bg} />
          <span>
            <strong>{q.bg}</strong>
            <code>{design.bg.toUpperCase()}</code>
          </span>
        </label>
      </div>
      {issue && (
        <p className="notice notice-warning" role="alert">
          <Icon name="exclamation-triangle" size={16} />
          {q[issue]}
        </p>
      )}

      <fieldset className="group">
        <legend className="field-label">{q.modulo}</legend>
        <div className="segmented">
          {MODULOS.map((m) => (
            <button
              key={m}
              type="button"
              aria-pressed={design.modulo === m}
              className={'segmented-btn' + (design.modulo === m ? ' is-active' : '')}
              onClick={() => set({ modulo: m })}
            >
              <Icon name={MODULO_ICON[m]} size={14} />
              {q.modulos[m]}
            </button>
          ))}
        </div>
      </fieldset>

      <div className="grid-fields">
        <div className="field">
          <label className="field-label" htmlFor="qr-margin">
            {q.margen}: {design.margen}
          </label>
          <input id="qr-margin" type="range" min={0} max={8} step={1} value={design.margen} onChange={(e) => set({ margen: Number(e.target.value) })} />
        </div>
        <div className="field">
          <label className="field-label" htmlFor="qr-ecc">
            {q.ecc}
          </label>
          <select id="qr-ecc" className="input" value={logo ? 'H' : design.ecc} disabled={!!logo} onChange={(e) => set({ ecc: e.target.value as Ecc })}>
            {ECCS.map((e) => (
              <option key={e} value={e}>
                {q.eccs[e]}
              </option>
            ))}
          </select>
          {logo && <small className="field-hint">{q.eccLogo}</small>}
        </div>
      </div>

      <div className="field">
        <span className="field-label">{q.logo}</span>
        <div className="logo-row">
          {logo && <img className="logo-thumb" src={logo} alt="" />}
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => file.current?.click()}>
            <Icon name="image" size={14} />
            {q.addLogo}
          </button>
          {logo && (
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => onLogo(null)}>
              <Icon name="x-lg" size={14} />
              {q.removeLogo}
            </button>
          )}
        </div>
        <input
          ref={file}
          type="file"
          accept="image/png,image/jpeg,image/svg+xml,image/webp"
          hidden
          data-testid="logo-input"
          onChange={(e) => {
            onLogo(e.target.files?.[0] ?? null);
            e.target.value = '';
          }}
        />
      </div>
    </section>
  );
}
