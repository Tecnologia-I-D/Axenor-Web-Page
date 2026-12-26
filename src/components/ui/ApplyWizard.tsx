import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { Trans, useTranslation } from 'react-i18next';
import { Link } from './LocalizedLink';
import { SERVICE_ICONS } from './ServiceIcons';
import { SERVICE_KEYS } from '../../data/services';
import type { ServiceKey } from '../../data/services';
import { trackLead } from '../../lib/tracking';
import { useLanguage } from '../../hooks/useLanguage';

/**
 * Formulario guiado de «Aplicar»: tres pasos cortos en los que casi todo se responde con un toque,
 * y los datos de contacto van al final. Sustituye al formulario de un solo bloque con un campo de
 * texto libre.
 *
 * El servidor (functions/api/apply.ts) no cambia: las respuestas se resumen en el campo `challenge`,
 * que el correo muestra respetando los saltos de línea.
 */

type Status = 'idle' | 'sending' | 'sent' | 'error';
type NeedKey = ServiceKey | 'unsure';

/** Opciones de cada pregunta: las claves viven aquí y los textos en i18n (apply:wizard.*). */
const NEED_KEYS: readonly NeedKey[] = [...SERVICE_KEYS, 'unsure'];
const STAGE_KEYS = ['blocking', 'new', 'improve', 'exploring'] as const;
const TIMING_KEYS = ['now', 'quarter', 'open'] as const;
const SIZE_KEYS = ['s', 'm', 'l', 'xl'] as const;
const STEP_KEYS = ['need', 'context', 'contact'] as const;

type StageKey = (typeof STAGE_KEYS)[number];
type TimingKey = (typeof TIMING_KEYS)[number];
type SizeKey = (typeof SIZE_KEYS)[number];

/** Endpoint de la Cloudflare Pages Function que envía el correo por Resend. */
const APPLY_ENDPOINT = '/api/apply';

/** Casilla de autorización de tratamiento de datos (Ley 1581 de 2012). */
const CONSENT_ID = 'apply-consent';
const CONSENT_ERROR_ID = 'apply-consent-error';

/** Título del paso en curso: rotula el grupo de opciones del primer paso. */
const TITLE_ID = 'apply-step-title';

const inputClass =
  'w-full rounded-md border border-carbon/55 bg-paper px-4 py-3 text-carbon placeholder:text-carbon-soft/70 focus:border-focus focus:outline-none focus:ring-2 focus:ring-focus/30';

/** Espacio que ocupa la barra de navegación fija, con margen (igual a `scroll-mt-28`). */
const NAVBAR_CLEARANCE = 112;

const isEmail = (value: string): boolean => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

function CheckMark({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </svg>
  );
}

function QuestionMarkIcon({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <path d="M9.5 9.5a2.5 2.5 0 1 1 3.6 2.2c-.7.4-1.1 1-1.1 1.8" />
      <path d="M12 17h.01" />
    </svg>
  );
}

interface ChoiceGroupProps<K extends string> {
  name: string;
  legend: string;
  hint?: string;
  options: readonly K[];
  value: K | '';
  label: (key: K) => string;
  onChange: (key: K) => void;
}

/** Pregunta de una sola respuesta: botones de radio nativos con apariencia de fila, para que se respondan con un toque. */
function ChoiceGroup<K extends string>({ name, legend, hint, options, value, label, onChange }: ChoiceGroupProps<K>) {
  return (
    <fieldset>
      <legend className="text-base font-semibold text-carbon">
        {legend}
        {hint ? <span className="ml-2 text-sm font-normal text-carbon-soft/75">{hint}</span> : null}
      </legend>
      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        {options.map((key) => (
          <label
            key={key}
            className={`flex cursor-pointer items-center justify-between gap-3 rounded-lg border px-4 py-3 text-sm font-medium transition-colors focus-within:ring-2 focus-within:ring-focus/40 ${
              value === key
                ? 'border-accent-text bg-accent/10 text-carbon'
                : 'border-carbon/20 bg-paper text-carbon hover:border-carbon/45'
            }`}
          >
            <input
              type="radio"
              name={name}
              className="sr-only"
              checked={value === key}
              onChange={() => onChange(key)}
            />
            <span>{label(key)}</span>
            <span
              className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                value === key ? 'border-accent-text bg-accent-text text-paper' : 'border-carbon/35'
              }`}
              aria-hidden="true"
            >
              {value === key ? <CheckMark className="h-3 w-3" /> : null}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export default function ApplyWizard() {
  const { t } = useTranslation('apply');
  const { t: tServices } = useTranslation('services');
  const lang = useLanguage();

  const [step, setStep] = useState(0);
  const [needs, setNeeds] = useState<NeedKey[]>([]);
  const [stage, setStage] = useState<StageKey | ''>('');
  const [timing, setTiming] = useState<TimingKey | ''>('');
  const [size, setSize] = useState<SizeKey | ''>('');
  const [detail, setDetail] = useState('');
  // `website` es un campo trampa (honeypot): invisible para humanos; si llega
  // con valor, lo envía un bot y el servidor lo descarta.
  const [contact, setContact] = useState({ name: '', email: '', company: '', website: '' });
  // Autorización previa, expresa e informada para tratar los datos (Ley 1581 de
  // 2012 y Decreto 1377 de 2013): sin ella no se envía nada.
  const [consent, setConsent] = useState(false);
  const [consentError, setConsentError] = useState(false);
  const [fieldError, setFieldError] = useState<'name' | 'email' | null>(null);
  const [status, setStatus] = useState<Status>('idle');

  // Al cambiar de paso (o al enviar), el formulario vuelve a quedar arriba, bajo la
  // barra fija, y el foco pasa al título del paso o a la confirmación: quien usa
  // teclado o lector de pantalla sabe que el contenido cambió. En la primera carga
  // no se mueve nada.
  const wrapRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const sentRef = useRef<HTMLDivElement>(null);
  const firstRender = useRef(true);
  const sent = status === 'sent';
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    const wrap = wrapRef.current;
    if (wrap) {
      const top = wrap.getBoundingClientRect().top;
      if (top < NAVBAR_CLEARANCE || top > window.innerHeight * 0.5) wrap.scrollIntoView({ block: 'start' });
    }
    (sent ? sentRef.current : headingRef.current)?.focus({ preventScroll: true });
  }, [step, sent]);

  const needLabel = (key: NeedKey): string =>
    key === 'unsure' ? t('wizard.need.unsure') : tServices(`items.${key}.name`);

  const toggleNeed = (key: NeedKey) =>
    setNeeds((prev) => {
      if (prev.includes(key)) return prev.filter((k) => k !== key);
      // «Aún no lo sé» y las capacidades se excluyen entre sí.
      if (key === 'unsure') return ['unsure'];
      return [...prev.filter((k) => k !== 'unsure'), key];
    });

  const stepValid = [needs.length > 0, stage !== '' && timing !== ''];
  const canContinue = step < 2 ? stepValid[step] : true;

  /** Las respuestas, en el campo de texto que ya recibe el servidor: una línea por pregunta. */
  const buildChallenge = (): string => {
    const lines = [
      `${t('wizard.summary.need')}: ${needs.map(needLabel).join(', ')}`,
      `${t('wizard.summary.stage')}: ${stage ? t(`wizard.stage.options.${stage}`) : ''}`,
      `${t('wizard.summary.timing')}: ${timing ? t(`wizard.timing.options.${timing}`) : ''}`,
    ];
    if (size) lines.push(`${t('wizard.summary.size')}: ${t(`wizard.size.options.${size}`)}`);
    if (detail.trim()) lines.push('', `${t('wizard.summary.detail')}:`, detail.trim());
    return lines.join('\n');
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (status === 'sending') return;

    // Enter en los dos primeros pasos avanza; solo el último envía.
    if (step < 2) {
      if (stepValid[step]) setStep(step + 1);
      return;
    }

    // Si un requerido está vacío o es solo espacios, enfoca el primero. La casilla
    // de autorización se valida aquí y no con `required` nativo, para mostrar
    // nuestro mensaje de error traducido y accesible.
    const firstInvalid = !contact.name.trim()
      ? 'apply-name'
      : !isEmail(contact.email.trim())
        ? 'apply-email'
        : !consent
          ? CONSENT_ID
          : null;
    if (firstInvalid) {
      if (firstInvalid === CONSENT_ID) setConsentError(true);
      setFieldError(firstInvalid === 'apply-name' ? 'name' : firstInvalid === 'apply-email' ? 'email' : null);
      document.getElementById(firstInvalid)?.focus();
      return;
    }
    setFieldError(null);

    setStatus('sending');
    try {
      // Se envía a la Cloudflare Pages Function, que manda el correo por Resend.
      // Viaja por HTTPS (cifrado en tránsito); no se guarda en ninguna BD.
      const res = await fetch(APPLY_ENDPOINT, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          name: contact.name.trim(),
          email: contact.email.trim(),
          company: contact.company.trim(),
          challenge: buildChallenge(),
          locale: lang,
          consent, // autorización de tratamiento de datos (el servidor exige true)
          website: contact.website, // honeypot
        }),
      });

      if (!res.ok) {
        setStatus('error');
        return;
      }

      setStatus('sent');
      trackLead(); // conversión: GA4 generate_lead + Google Ads + Meta Lead
    } catch {
      setStatus('error');
    }
  };

  if (sent) {
    return (
      <div ref={wrapRef} className="scroll-mt-28">
        <div
          ref={sentRef}
          tabIndex={-1}
          role="status"
          className="rounded-xl border border-green-600/30 bg-green-600/10 p-8 text-carbon focus:outline-none md:p-10"
        >
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-green-700 text-paper">
            <CheckMark className="h-5 w-5" />
          </span>
          <p className="mt-4 text-lg font-semibold">{t('form.confirmation')}</p>
        </div>
      </div>
    );
  }

  const stepName = STEP_KEYS[step];

  return (
    <div ref={wrapRef} className="scroll-mt-28">
      <form
        onSubmit={handleSubmit}
        noValidate
        className="rounded-xl border border-carbon/10 bg-surface p-6 shadow-sm sm:p-8 md:p-10"
      >
        {/* Honeypot anti-bots: oculto a usuarios reales (off-screen), los
            bots tienden a rellenarlo y el servidor descarta esos envíos. */}
        <input
          type="text"
          name="website"
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          className="absolute left-[-9999px] h-0 w-0 opacity-0"
          value={contact.website}
          onChange={(e) => setContact((prev) => ({ ...prev, website: e.target.value }))}
        />

        {/* Avance: tres tramos. El paso actual se anuncia en el texto de abajo. */}
        <ol className="grid grid-cols-3 gap-2" aria-label={t('wizard.progressLabel')}>
          {STEP_KEYS.map((key, index) => (
            <li key={key} aria-current={index === step ? 'step' : undefined}>
              <span className={`block h-1 rounded-full ${index <= step ? 'bg-accent' : 'bg-carbon/15'}`} />
              <span className={`mt-2 block text-xs font-semibold uppercase tracking-wide ${index === step ? 'text-carbon' : 'text-carbon-soft/70'}`}>
                {t(`wizard.steps.${key}`)}
              </span>
            </li>
          ))}
        </ol>
        <p className="sr-only" aria-live="polite">
          {t('wizard.stepOf', { current: step + 1, total: STEP_KEYS.length })}
        </p>

        <h2 id={TITLE_ID} ref={headingRef} tabIndex={-1} className="mt-8 text-2xl font-semibold text-carbon focus:outline-none">
          {t(`wizard.${stepName}.title`)}
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-carbon-soft/80">{t(`wizard.${stepName}.hint`)}</p>

        {step === 0 && (
          <div role="group" aria-labelledby={TITLE_ID} className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-3">
            {NEED_KEYS.map((key) => {
              const Icon = key === 'unsure' ? QuestionMarkIcon : SERVICE_ICONS[key];
              const selected = needs.includes(key);
              return (
                <button
                  key={key}
                  type="button"
                  role="checkbox"
                  aria-checked={selected}
                  onClick={() => toggleNeed(key)}
                  className={`relative flex gap-4 rounded-lg border p-4 pr-10 text-left transition-colors ${
                    key === 'unsure'
                      ? 'col-span-2 flex-row items-center md:col-span-3'
                      : 'min-h-28 flex-col items-start justify-between'
                  } ${selected ? 'border-accent-text bg-accent/10' : 'border-carbon/20 bg-paper hover:border-carbon/45'}`}
                >
                  <Icon className={`h-7 w-7 shrink-0 ${selected ? 'text-accent-text' : 'text-carbon-soft'}`} />
                  <span className="text-sm font-semibold leading-snug text-carbon">{needLabel(key)}</span>
                  <span
                    className={`absolute right-3 flex h-5 w-5 items-center justify-center rounded-full border ${
                      key === 'unsure' ? 'top-1/2 -translate-y-1/2' : 'top-3'
                    } ${selected ? 'border-accent-text bg-accent-text text-paper' : 'border-carbon/35'}`}
                    aria-hidden="true"
                  >
                    {selected ? <CheckMark className="h-3 w-3" /> : null}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {step === 1 && (
          <div className="mt-6 grid gap-7">
            <ChoiceGroup
              name="apply-stage"
              legend={t('wizard.stage.legend')}
              options={STAGE_KEYS}
              value={stage}
              label={(key) => t(`wizard.stage.options.${key}`)}
              onChange={setStage}
            />
            <ChoiceGroup
              name="apply-timing"
              legend={t('wizard.timing.legend')}
              options={TIMING_KEYS}
              value={timing}
              label={(key) => t(`wizard.timing.options.${key}`)}
              onChange={setTiming}
            />
            <ChoiceGroup
              name="apply-size"
              legend={t('wizard.size.legend')}
              hint={t('wizard.optional')}
              options={SIZE_KEYS}
              value={size}
              label={(key) => t(`wizard.size.options.${key}`)}
              onChange={setSize}
            />
            <div>
              <label htmlFor="apply-detail" className="block text-base font-semibold text-carbon">
                {t('wizard.detail.label')}
                <span className="ml-2 text-sm font-normal text-carbon-soft/75">{t('wizard.optional')}</span>
              </label>
              <textarea
                id="apply-detail"
                rows={3}
                maxLength={4000}
                className={`${inputClass} mt-3`}
                placeholder={t('wizard.detail.placeholder')}
                value={detail}
                onChange={(e) => setDetail(e.target.value)}
              />
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="mt-6 grid gap-6">
            {/* Lo que ya respondió, a la vista, con un camino para corregirlo. */}
            <div className="rounded-lg border border-carbon/15 bg-paper p-4">
              <div className="flex items-start justify-between gap-4">
                <p className="text-sm leading-relaxed text-carbon">
                  <span className="font-semibold">{needs.map(needLabel).join(' · ')}</span>
                  <br />
                  <span className="text-carbon-soft/85">
                    {[stage && t(`wizard.stage.options.${stage}`), timing && t(`wizard.timing.options.${timing}`)]
                      .filter(Boolean)
                      .join(' · ')}
                  </span>
                </p>
                <button
                  type="button"
                  onClick={() => setStep(0)}
                  className="shrink-0 text-sm font-medium text-accent-text underline underline-offset-4 hover:no-underline"
                >
                  {t('wizard.edit')}
                </button>
              </div>
            </div>
            <div>
              <label htmlFor="apply-name" className="mb-2 block text-sm font-semibold text-carbon">
                {t('form.name')} <span className="text-accent-text">*</span>
              </label>
              <input
                id="apply-name"
                type="text"
                required
                maxLength={120}
                autoComplete="name"
                aria-invalid={fieldError === 'name' || undefined}
                aria-describedby={fieldError === 'name' ? 'apply-name-error' : undefined}
                className={inputClass}
                value={contact.name}
                onChange={(e) => setContact((prev) => ({ ...prev, name: e.target.value }))}
              />
              {fieldError === 'name' && (
                <p id="apply-name-error" role="alert" className="mt-2 text-sm font-medium text-accent-text">
                  {t('wizard.errors.name')}
                </p>
              )}
            </div>
            <div>
              <label htmlFor="apply-email" className="mb-2 block text-sm font-semibold text-carbon">
                {t('form.email')} <span className="text-accent-text">*</span>
              </label>
              <input
                id="apply-email"
                type="email"
                required
                maxLength={160}
                autoComplete="email"
                aria-invalid={fieldError === 'email' || undefined}
                aria-describedby={fieldError === 'email' ? 'apply-email-error' : undefined}
                className={inputClass}
                value={contact.email}
                onChange={(e) => setContact((prev) => ({ ...prev, email: e.target.value }))}
              />
              {fieldError === 'email' && (
                <p id="apply-email-error" role="alert" className="mt-2 text-sm font-medium text-accent-text">
                  {t('wizard.errors.email')}
                </p>
              )}
            </div>
            <div>
              <label htmlFor="apply-company" className="mb-2 block text-sm font-semibold text-carbon">
                {t('form.company')}
              </label>
              <input
                id="apply-company"
                type="text"
                maxLength={160}
                autoComplete="organization"
                className={inputClass}
                value={contact.company}
                onChange={(e) => setContact((prev) => ({ ...prev, company: e.target.value }))}
              />
            </div>

            {/* Autorización de tratamiento de datos. El foco visible lo pone la
                regla global :focus-visible de index.css; la política se abre en
                otra pestaña para no perder lo respondido. */}
            <div>
              <div className="flex items-start gap-3">
                <input
                  id={CONSENT_ID}
                  type="checkbox"
                  aria-required="true"
                  aria-invalid={consentError || undefined}
                  aria-describedby={consentError ? CONSENT_ERROR_ID : undefined}
                  className="mt-1 h-4 w-4 shrink-0 cursor-pointer accent-focus"
                  checked={consent}
                  onChange={(e) => {
                    setConsent(e.target.checked);
                    if (e.target.checked) setConsentError(false);
                  }}
                />
                <label htmlFor={CONSENT_ID} className="text-sm leading-relaxed text-carbon">
                  <Trans
                    t={t}
                    i18nKey="form.consent"
                    components={{
                      policy: (
                        <Link
                          to="/legal/privacidad"
                          target="_blank"
                          rel="noopener"
                          className="font-medium text-accent-text underline underline-offset-4 hover:no-underline"
                        />
                      ),
                      newTab: <span className="sr-only" />,
                    }}
                  />{' '}
                  <span className="text-accent-text">*</span>
                </label>
              </div>
              {consentError && (
                <p
                  id={CONSENT_ERROR_ID}
                  role="alert"
                  className="mt-3 rounded-md border border-red-600/30 bg-red-600/10 px-4 py-2 text-sm font-medium text-carbon"
                >
                  {t('form.consentError')}
                </p>
              )}
            </div>
          </div>
        )}

        <div className="mt-8 flex flex-wrap items-center gap-3">
          {step > 0 && (
            <button
              type="button"
              onClick={() => setStep(step - 1)}
              className="rounded-md border border-carbon/30 px-6 py-3.5 font-semibold text-carbon transition hover:border-carbon/60"
            >
              {t('wizard.back')}
            </button>
          )}
          <button
            type="submit"
            disabled={!canContinue || status === 'sending'}
            className="flex-1 whitespace-nowrap rounded-md bg-accent px-6 py-3.5 font-semibold text-on-accent shadow-lg shadow-accent/25 transition hover:bg-accent/90 disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none sm:flex-none sm:px-8"
          >
            {step < 2 ? t('wizard.next') : status === 'sending' ? t('form.sending') : t('form.submit')}
          </button>
        </div>

        {status === 'error' && (
          <p role="alert" className="mt-6 rounded-md border border-red-600/30 bg-red-600/10 px-4 py-3 text-sm font-medium text-carbon">
            {t('form.error')}
          </p>
        )}
        <p className="mt-6 text-sm leading-relaxed text-carbon-soft/75">{t('form.note')}</p>
      </form>
    </div>
  );
}
