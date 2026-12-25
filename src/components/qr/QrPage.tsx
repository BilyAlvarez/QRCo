import { useEffect, useMemo, useState } from 'react';
import type { QrFields, QrTipo } from '../../types';
import { QR_TIPOS, defaultFields } from '../../qr/fields';
import { buildPayload, validateFields } from '../../qr/payload';
import { makeMatrix, renderSvg } from '../../qr/render';
import { DEFAULT_DESIGN, DESIGN_KEY, loadDesign, save } from '../../state/storage';
import { copyImage, downloadBlob, readAsDataUrl, svgToPng } from '../../utils/files';
import { useLang } from '../../i18n/LanguageContext';
import { useToast } from '../ui/Toast';
import QrContent, { QrTypePicker } from './QrContent';
import { PASOS, QrTabs, QrWizard, type Paso } from './QrSteps';
import QrDesignPanel from './QrDesignPanel';
import QrPreview from './QrPreview';

export interface WifiPreset {
  clave: string;
  n: number;
}

const MAX_LOGO = 1024 * 1024;

const initialFields = () => Object.fromEntries(QR_TIPOS.map((x) => [x, defaultFields(x)])) as Record<QrTipo, QrFields>;

export default function QrPage({ preset }: { preset: WifiPreset | null }) {
  const { t } = useLang();
  const q = t.qr;
  const toast = useToast();
  const [tipo, setTipo] = useState<QrTipo>('url');
  const [all, setAll] = useState(initialFields);
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [showErrors, setShowErrors] = useState(false);
  const [design, setDesign] = useState(loadDesign);
  const [logo, setLogo] = useState<string | null>(null);
  const [modo, setModo] = useState<'wizard' | 'tabs'>('wizard');
  const [paso, setPaso] = useState<Paso>('tipo');

  useEffect(() => save(DESIGN_KEY, design), [design]);

  useEffect(() => {
    if (!preset) return;
    setTipo('wifi');
    setShowErrors(false);
    setModo('tabs');
    setPaso('contenido');
    setAll((prev) => ({ ...prev, wifi: { ...prev.wifi, seguridad: prev.wifi.seguridad === 'nopass' ? 'WPA' : prev.wifi.seguridad, clave: preset.clave } }));
  }, [preset]);

  const fields = all[tipo];
  const errors = useMemo(() => validateFields(tipo, fields), [tipo, fields]);
  const valid = Object.keys(errors).length === 0;
  const payload = useMemo(() => (valid ? buildPayload(tipo, fields) : ''), [valid, tipo, fields]);
  const ecc = logo ? 'H' : design.ecc;
  const matrix = useMemo(() => makeMatrix(payload, ecc), [payload, ecc]);
  const svg = useMemo(() => (matrix ? renderSvg(matrix, design, logo) : null), [matrix, design, logo]);
  const status = !valid ? 'invalid' : matrix ? 'ok' : payload ? 'tooLong' : 'empty';

  const changeTipo = (next: QrTipo) => {
    setTipo(next);
    setTouched({});
    setShowErrors(false);
    if (modo === 'wizard') setPaso('contenido');
  };

  const invalid: Paso[] = valid ? [] : ['contenido'];

  const blockInvalid = () => {
    setShowErrors(true);
    toast(q.fixErrors, 'error');
    setTimeout(() => document.querySelector<HTMLElement>('.qr-form [aria-invalid="true"]')?.focus(), 0);
  };

  const goto = (target: Paso) => {
    if (modo === 'wizard' && PASOS.indexOf(target) > PASOS.indexOf('contenido') && !valid) {
      setPaso('contenido');
      return blockInvalid();
    }
    setPaso(target);
  };

  const next = () => {
    const i = PASOS.indexOf(paso);
    if (paso === 'contenido' && !valid) return blockInvalid();
    if (i < PASOS.length - 1) return setPaso(PASOS[i + 1]);
    setModo('tabs');
    toast(t.wizard.done, 'success');
    if (window.matchMedia?.('(max-width: 959px)').matches) document.querySelector('.qr-side')?.scrollIntoView?.({ behavior: 'smooth' });
  };

  const back = () => setPaso(PASOS[Math.max(0, PASOS.indexOf(paso) - 1)]);

  const skip = () => {
    setModo('tabs');
    setPaso(valid ? 'diseno' : 'contenido');
  };

  const restart = () => {
    setAll((prev) => ({ ...prev, [tipo]: defaultFields(tipo) }));
    setTouched({});
    setShowErrors(false);
    setModo('wizard');
    setPaso('tipo');
    toast(t.wizard.restarted, 'info');
  };

  const changeField = (key: string, value: string) => {
    setAll((prev) => ({ ...prev, [tipo]: { ...prev[tipo], [key]: value } }));
    setTouched((prev) => ({ ...prev, [key]: true }));
  };

  const ready = (): string | null => {
    if (!valid) {
      if (modo === 'tabs' || paso !== 'contenido') setPaso('contenido');
      blockInvalid();
      return null;
    }
    if (!svg) {
      toast(q.tooLong, 'error');
      return null;
    }
    return svg;
  };

  const fileName = (ext: string) => `qrco-${tipo}.${ext}`;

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
    paso === 'tipo' ? (
      <QrTypePicker tipo={tipo} onTipo={changeTipo} />
    ) : paso === 'contenido' ? (
      <QrContent tipo={tipo} fields={fields} onField={changeField} errors={errors} touched={touched} showErrors={showErrors} />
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
          {modo === 'wizard' ? (
            <QrWizard paso={paso} invalid={invalid} onJump={goto} onBack={back} onNext={next} onSkip={skip}>
              {panel}
            </QrWizard>
          ) : (
            <QrTabs paso={paso} invalid={invalid} onSelect={setPaso} onRestart={restart}>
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
