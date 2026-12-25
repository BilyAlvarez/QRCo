import type { KeyboardEvent, ReactNode } from 'react';
import { useLang } from '../../i18n/LanguageContext';
import Icon from '../ui/Icon';

export type Paso = 'tipo' | 'contenido' | 'diseno';
export const PASOS: Paso[] = ['tipo', 'contenido', 'diseno'];
export const PASO_ICON: Record<Paso, string> = { tipo: 'grid', contenido: 'pencil-square', diseno: 'palette' };

interface WizardProps {
  paso: Paso;
  invalid: Paso[];
  onJump: (p: Paso) => void;
  onBack: () => void;
  onNext: () => void;
  onSkip: () => void;
  children: ReactNode;
}

export function QrWizard({ paso, invalid, onJump, onBack, onNext, onSkip, children }: WizardProps) {
  const { t } = useLang();
  const w = t.wizard;
  const i = PASOS.indexOf(paso);
  const last = i === PASOS.length - 1;

  return (
    <div className="wizard">
      <div className="wizard-head">
        <div>
          <h2 className="wizard-title">{w.title}</h2>
          <p className="wizard-step">
            {w.step.replace('{n}', String(i + 1)).replace('{total}', String(PASOS.length))} · {w.steps[paso]}
          </p>
        </div>
        <button type="button" className="btn btn-ghost btn-sm" onClick={onSkip}>
          {w.skip}
          <Icon name="chevron-double-right" size={14} />
        </button>
      </div>
      <ol className="steps">
        {PASOS.map((p, idx) => (
          <li key={p}>
            <button
              type="button"
              className={'step' + (idx === i ? ' is-current' : '') + (idx < i ? ' is-done' : '') + (invalid.includes(p) && idx < i ? ' has-error' : '')}
              aria-current={idx === i ? 'step' : undefined}
              onClick={() => onJump(p)}
            >
              <span className="step-dot">{idx < i ? <Icon name="check-lg" size={14} /> : idx + 1}</span>
              <span className="step-label">{w.steps[p]}</span>
            </button>
          </li>
        ))}
      </ol>
      <div className="wizard-body">{children}</div>
      <div className="wizard-nav">
        <button type="button" className="btn btn-secondary" onClick={onBack} disabled={i === 0}>
          <Icon name="arrow-left" size={16} />
          {w.back}
        </button>
        <button type="button" className="btn btn-primary" onClick={onNext}>
          {last ? w.finish : w.next}
          <Icon name={last ? 'check-lg' : 'arrow-right'} size={16} />
        </button>
      </div>
    </div>
  );
}

interface TabsProps {
  paso: Paso;
  invalid: Paso[];
  onSelect: (p: Paso) => void;
  onRestart: () => void;
  children: ReactNode;
}

export function QrTabs({ paso, invalid, onSelect, onRestart, children }: TabsProps) {
  const { t } = useLang();
  const w = t.wizard;

  const onKey = (e: KeyboardEvent) => {
    const i = PASOS.indexOf(paso);
    const next = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? PASOS.length - 1 : null;
    if (next === null) return;
    e.preventDefault();
    const p = PASOS[(next + PASOS.length) % PASOS.length];
    onSelect(p);
    document.getElementById(`tab-${p}`)?.focus();
  };

  return (
    <div className="qr-tabs">
      <div className="tabs-head">
        <div className="tabs" role="tablist" aria-label={t.qr.title} onKeyDown={onKey}>
          {PASOS.map((p) => (
            <button
              key={p}
              id={`tab-${p}`}
              type="button"
              role="tab"
              aria-selected={paso === p}
              aria-controls="qr-tabpanel"
              tabIndex={paso === p ? 0 : -1}
              className={'tab' + (paso === p ? ' is-active' : '')}
              onClick={() => onSelect(p)}
            >
              <Icon name={invalid.includes(p) ? 'exclamation-circle' : PASO_ICON[p]} size={16} className={invalid.includes(p) ? 'text-danger' : ''} />
              {w.steps[p]}
            </button>
          ))}
        </div>
        <button type="button" className="btn btn-ghost btn-sm" onClick={onRestart}>
          <Icon name="plus-lg" size={14} />
          {w.restart}
        </button>
      </div>
      <div id="qr-tabpanel" role="tabpanel" aria-labelledby={`tab-${paso}`}>
        {children}
      </div>
    </div>
  );
}
