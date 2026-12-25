import type { KeyboardEvent, ReactNode } from 'react';
import { useLang } from '../../i18n/LanguageContext';
import Icon from '../ui/Icon';

export type Step = 'type' | 'content' | 'design';
export const STEPS: Step[] = ['type', 'content', 'design'];
export const STEP_ICON: Record<Step, string> = { type: 'grid', content: 'pencil-square', design: 'palette' };

interface WizardProps {
  step: Step;
  invalid: Step[];
  onJump: (p: Step) => void;
  onBack: () => void;
  onNext: () => void;
  onSkip: () => void;
  children: ReactNode;
}

export function QrWizard({ step, invalid, onJump, onBack, onNext, onSkip, children }: WizardProps) {
  const { t } = useLang();
  const w = t.wizard;
  const i = STEPS.indexOf(step);
  const last = i === STEPS.length - 1;

  return (
    <div className="wizard">
      <div className="wizard-head">
        <div>
          <h2 className="wizard-title">{w.title}</h2>
          <p className="wizard-step">
            {w.stepOf.replace('{n}', String(i + 1)).replace('{total}', String(STEPS.length))} · {w.steps[step]}
          </p>
        </div>
        <button type="button" className="btn btn-ghost btn-sm" onClick={onSkip}>
          {w.skip}
          <Icon name="chevron-double-right" size={14} />
        </button>
      </div>
      <ol className="steps">
        {STEPS.map((p, idx) => (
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
  step: Step;
  invalid: Step[];
  onSelect: (p: Step) => void;
  onRestart: () => void;
  children: ReactNode;
}

export function QrTabs({ step, invalid, onSelect, onRestart, children }: TabsProps) {
  const { t } = useLang();
  const w = t.wizard;

  const onKey = (e: KeyboardEvent) => {
    const i = STEPS.indexOf(step);
    const next = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? STEPS.length - 1 : null;
    if (next === null) return;
    e.preventDefault();
    const p = STEPS[(next + STEPS.length) % STEPS.length];
    onSelect(p);
    document.getElementById(`tab-${p}`)?.focus();
  };

  return (
    <div className="qr-tabs">
      <div className="tabs-head">
        <div className="tabs" role="tablist" aria-label={t.qr.title} onKeyDown={onKey}>
          {STEPS.map((p) => (
            <button
              key={p}
              id={`tab-${p}`}
              type="button"
              role="tab"
              aria-selected={step === p}
              aria-controls="qr-tabpanel"
              tabIndex={step === p ? 0 : -1}
              className={'tab' + (step === p ? ' is-active' : '')}
              onClick={() => onSelect(p)}
            >
              <Icon name={invalid.includes(p) ? 'exclamation-circle' : STEP_ICON[p]} size={16} className={invalid.includes(p) ? 'text-danger' : ''} />
              {w.steps[p]}
            </button>
          ))}
        </div>
        <button type="button" className="btn btn-ghost btn-sm" onClick={onRestart}>
          <Icon name="plus-lg" size={14} />
          {w.restart}
        </button>
      </div>
      <div id="qr-tabpanel" role="tabpanel" aria-labelledby={`tab-${step}`}>
        {children}
      </div>
    </div>
  );
}
