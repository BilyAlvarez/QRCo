import { useEffect, useMemo, useState } from 'react';
import type { QrFields, QrType } from '../../types';
import { QR_TYPES, defaultFields } from '../../qr/fields';
import { buildPayload, validateFields } from '../../qr/payload';
import { makeMatrix, renderSvg } from '../../qr/render';
import { DEFAULT_DESIGN, DESIGN_KEY, loadDesign, save } from '../../state/storage';
import { copyImage, downloadBlob, readAsDataUrl, svgToPng } from '../../utils/files';
import { useLang } from '../../i18n/LanguageContext';
import { useToast } from '../ui/Toast';
import QrContent, { QrTypePicker } from './QrContent';
import { STEPS, QrTabs, QrWizard, type Step } from './QrSteps';
import QrDesignPanel from './QrDesignPanel';
import QrPreview from './QrPreview';

export interface WifiPreset {
  password: string;
  n: number;
}

const MAX_LOGO = 1024 * 1024;

const initialFields = () => Object.fromEntries(QR_TYPES.map((x) => [x, defaultFields(x)])) as Record<QrType, QrFields>;

export default function QrPage({ preset }: { preset: WifiPreset | null }) {
  const { t } = useLang();
  const q = t.qr;
  const toast = useToast();
  const [qrType, setQrType] = useState<QrType>('url');
  const [all, setAll] = useState(initialFields);
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [showErrors, setShowErrors] = useState(false);
  const [design, setDesign] = useState(loadDesign);
  const [logo, setLogo] = useState<string | null>(null);
  const [mode, setMode] = useState<'wizard' | 'tabs'>('wizard');
  const [step, setStep] = useState<Step>('type');

  useEffect(() => save(DESIGN_KEY, design), [design]);

  useEffect(() => {
    if (!preset) return;
    setQrType('wifi');
    setShowErrors(false);
    setMode('tabs');
    setStep('content');
    setAll((prev) => ({ ...prev, wifi: { ...prev.wifi, security: prev.wifi.security === 'nopass' ? 'WPA' : prev.wifi.security, password: preset.password } }));
  }, [preset]);

  const fields = all[qrType];
  const errors = useMemo(() => validateFields(qrType, fields), [qrType, fields]);
  const valid = Object.keys(errors).length === 0;
  const payload = useMemo(() => (valid ? buildPayload(qrType, fields) : ''), [valid, qrType, fields]);
  const ecc = logo ? 'H' : design.ecc;
  const matrix = useMemo(() => makeMatrix(payload, ecc), [payload, ecc]);
  const svg = useMemo(() => (matrix ? renderSvg(matrix, design, logo) : null), [matrix, design, logo]);
  const status = !valid ? 'invalid' : matrix ? 'ok' : payload ? 'tooLong' : 'empty';

  const changeQrType = (next: QrType) => {
    setQrType(next);
    setTouched({});
    setShowErrors(false);
    if (mode === 'wizard') setStep('content');
  };

  const invalid: Step[] = valid ? [] : ['content'];

  const blockInvalid = () => {
    setShowErrors(true);
    toast(q.fixErrors, 'error');
    setTimeout(() => document.querySelector<HTMLElement>('.qr-form [aria-invalid="true"]')?.focus(), 0);
  };

  const goto = (target: Step) => {
    if (mode === 'wizard' && STEPS.indexOf(target) > STEPS.indexOf('content') && !valid) {
      setStep('content');
      return blockInvalid();
    }
    setStep(target);
  };

  const next = () => {
    const i = STEPS.indexOf(step);
    if (step === 'content' && !valid) return blockInvalid();
    if (i < STEPS.length - 1) return setStep(STEPS[i + 1]);
    setMode('tabs');
    toast(t.wizard.done, 'success');
    if (window.matchMedia?.('(max-width: 959px)').matches) document.querySelector('.qr-side')?.scrollIntoView?.({ behavior: 'smooth' });
  };

  const back = () => setStep(STEPS[Math.max(0, STEPS.indexOf(step) - 1)]);

  const skip = () => {
    setMode('tabs');
    setStep(valid ? 'design' : 'content');
  };

  const restart = () => {
    setAll((prev) => ({ ...prev, [qrType]: defaultFields(qrType) }));
    setTouched({});
    setShowErrors(false);
    setMode('wizard');
    setStep('type');
    toast(t.wizard.restarted, 'info');
  };

  const changeField = (key: string, value: string) => {
    setAll((prev) => ({ ...prev, [qrType]: { ...prev[qrType], [key]: value } }));
    setTouched((prev) => ({ ...prev, [key]: true }));
  };

  const ready = (): string | null => {
    if (!valid) {
      if (mode === 'tabs' || step !== 'content') setStep('content');
      blockInvalid();
      return null;
    }
    if (!svg) {
      toast(q.tooLong, 'error');
      return null;
    }
    return svg;
  };

  const fileName = (ext: string) => `qrco-${qrType}.${ext}`;

  const onPng = async (size: number) => {
    const code = ready();
    if (!code) return;
    try {
      downloadBlob(await svgToPng(code, size), fileName('png'));
      toast(q.downloaded, 'success');
    } catch {
      toast(q.copyError, 'error');
    }
  };

  const onSvg = () => {
    const code = ready();
    if (!code) return;
    downloadBlob(new Blob([code], { type: 'image/svg+xml' }), fileName('svg'));
    toast(q.downloaded, 'success');
  };

  const onCopy = async (size: number) => {
    const code = ready();
    if (!code) return;
    try {
      const ok = await copyImage(await svgToPng(code, size));
      toast(ok ? q.copied : q.copyError, ok ? 'success' : 'error');
    } catch {
      toast(q.copyError, 'error');
    }
  };

  const onLogo = async (file: File | null) => {
    if (!file) return setLogo(null);
    if (!file.type.startsWith('image/')) return toast(q.logoError, 'error');
    if (file.size > MAX_LOGO) return toast(q.logoTooBig, 'error');
    try {
      setLogo(await readAsDataUrl(file));
    } catch {
      toast(q.logoError, 'error');
    }
  };

  const onReset = () => {
    setDesign({ ...DEFAULT_DESIGN });
    setLogo(null);
    toast(q.resetDone, 'success');
  };

  const panel =
    step === 'type' ? (
      <QrTypePicker qrType={qrType} onQrType={changeQrType} />
    ) : step === 'content' ? (
      <QrContent qrType={qrType} fields={fields} onField={changeField} errors={errors} touched={touched} showErrors={showErrors} />
    ) : (
      <QrDesignPanel design={design} onChange={setDesign} logo={logo} onLogo={onLogo} onReset={onReset} />
    );

  return (
    <div className="page">
      <header className="page-head">
        <h1>{q.title}</h1>
        <p>{q.subtitle}</p>
      </header>
      <div className="qr-layout">
        <div className="qr-form">
          {mode === 'wizard' ? (
            <QrWizard step={step} invalid={invalid} onJump={goto} onBack={back} onNext={next} onSkip={skip}>
              {panel}
            </QrWizard>
          ) : (
            <QrTabs step={step} invalid={invalid} onSelect={setStep} onRestart={restart}>
              {panel}
            </QrTabs>
          )}
        </div>
        <aside className="qr-side">
          <QrPreview svg={svg} status={status} chars={payload.length} onPng={onPng} onSvg={onSvg} onCopy={onCopy} />
        </aside>
      </div>
    </div>
  );
}
