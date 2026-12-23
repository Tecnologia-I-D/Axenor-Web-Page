import { Link } from '../components/ui/LocalizedLink';
import { useTranslation } from 'react-i18next';
import CaseSchema from '../components/seo/CaseSchema';
import SectionHeading from '../components/ui/SectionHeading';
import ScreenTour, { AristoShot } from '../components/aristo/ScreenTour';
import { ARISTO_METRICS, ARISTO_STACK } from '../data/aristo';
import { APPLY_ROUTE } from '../data/company';

const FACT_KEYS = ['role', 'scope', 'status'] as const;
const STORY_KEYS = ['challenge', 'solution', 'result'] as const;
const ENGINEERING_KEYS = ['scoring', 'grounded', 'queue', 'privacy', 'access', 'bilingual'] as const;
const PROCESS_KEYS = ['understand', 'design', 'build', 'secure'] as const;

/**
 * Caso de software a la medida con IA: /casos/aristo
 * Aristo es de nuestro cliente: el caso cuenta cómo una metodología experta
 * (instrumentos de evaluación ISO 15189:2022) se convirtió en una plataforma
 * que entrega el resultado sin intervención humana. Todas las cifras salen de
 * la documentación técnica del proyecto; las capturas usan datos de
 * demostración.
 */
export default function CaseAristo() {
  const { t } = useTranslation('aristo');
  const capabilities = t('capabilities.items', { returnObjects: true }) as string[];

  return (
    <>
      <CaseSchema path="/casos/aristo" name={t('hero.title')} description={t('meta.description')} />

      {/* Hero: transparente sobre la red 3D, como el resto de cabeceras */}
      <section className="relative px-6 pb-16 pt-36">
        <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-[5fr_7fr]">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.35em] text-accent-text md:text-sm">
              {t('hero.kicker')}
            </p>
            <h1 className="mt-4 text-5xl font-bold tracking-tight text-carbon md:text-6xl">{t('hero.title')}</h1>
            <p className="mt-4 text-xl font-medium text-accent-text md:text-2xl">{t('hero.lead')}</p>
            <p className="mt-5 text-lg leading-relaxed text-carbon-soft/75">{t('hero.text')}</p>
            <div className="mt-9 flex flex-wrap items-center gap-4">
              <Link
                to={APPLY_ROUTE.path}
                className="rounded-md bg-accent px-8 py-3 font-semibold text-on-accent shadow-lg shadow-accent/25 transition hover:bg-accent/90"
              >
                {t('hero.cta')}
              </Link>
              <a
                href="#pantallas"
                className="rounded-md border-2 border-carbon px-8 py-3 font-semibold text-carbon transition hover:border-accent hover:text-accent-text"
              >
                {t('hero.ctaSecondary')}
              </a>
            </div>
          </div>
          <AristoShot screen="results" />
        </div>
      </section>

      {/* Ficha rápida del proyecto */}
      <section className="relative bg-paper py-10">
        <dl className="mx-auto grid max-w-6xl gap-6 px-6 sm:grid-cols-3">
          {FACT_KEYS.map((key) => (
            <div key={key} className="border-l-4 border-accent pl-4">
              <dt className="text-xs font-semibold uppercase tracking-wider text-carbon-soft/75">
                {t(`facts.${key}.label`)}
              </dt>
              <dd className="mt-1 font-semibold text-carbon">{t(`facts.${key}.value`)}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* Reto · Solución · Resultado */}
      <section className="relative bg-surface py-20">
        <div className="mx-auto grid max-w-6xl gap-8 px-6 md:grid-cols-3">
          {STORY_KEYS.map((key, index) => (
            <article key={key} className="rounded-xl bg-paper p-8 shadow-sm">
              <span className="text-sm font-bold tracking-widest text-accent-text">
                {String(index + 1).padStart(2, '0')}
              </span>
              <h2 className="mt-2 text-2xl font-bold text-carbon">{t(`story.${key}.title`)}</h2>
              <p className="mt-4 leading-relaxed text-carbon-soft/80">{t(`story.${key}.text`)}</p>
            </article>
          ))}
        </div>
      </section>

      {/* Cifras */}
      <section className="relative bg-carbon py-16 text-paper">
        <dl className="mx-auto grid max-w-6xl grid-cols-2 gap-8 px-6 md:grid-cols-3 lg:grid-cols-6">
          {ARISTO_METRICS.map(({ key, value }) => (
            <div key={key} className="flex flex-col-reverse justify-end text-center">
              <dt className="mt-2 text-sm leading-snug text-paper/65">{t(`metrics.${key}`)}</dt>
              <dd className="text-4xl font-bold text-accent-on-dark">{value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <ScreenTour />

      {/* Ingeniería */}
      <section className="relative bg-paper py-24">
        <div className="mx-auto max-w-6xl px-6">
          <SectionHeading title={t('engineering.title')} subtitle={t('engineering.subtitle')} />
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {ENGINEERING_KEYS.map((key) => (
              <article key={key} className="rounded-xl border-t-4 border-accent bg-surface p-7 shadow-sm">
                <h3 className="text-lg font-bold text-carbon">{t(`engineering.items.${key}.title`)}</h3>
                <p className="mt-3 leading-relaxed text-carbon-soft/80">{t(`engineering.items.${key}.text`)}</p>
              </article>
            ))}
          </div>
          <div className="mt-12 text-center">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-carbon-soft/75">
              {t('engineering.stack')}
            </h3>
            <ul className="mt-4 flex flex-wrap justify-center gap-2">
              {ARISTO_STACK.map((tech) => (
                <li
                  key={tech}
                  className="rounded-full border border-carbon/15 bg-paper px-3 py-1 text-xs font-semibold uppercase tracking-wide text-carbon-soft"
                >
                  {tech}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Cómo lo construimos: el método de Axenor aplicado a este caso */}
      <section className="relative bg-surface py-24">
        <div className="mx-auto max-w-6xl px-6">
          <SectionHeading title={t('process.title')} subtitle={t('process.subtitle')} />
          <ol className="grid gap-8 md:grid-cols-4">
            {PROCESS_KEYS.map((key, index) => (
              <li key={key}>
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-accent text-lg font-bold text-on-accent">
                  {index + 1}
                </span>
                <h3 className="mt-4 text-lg font-bold text-carbon">{t(`process.items.${key}.title`)}</h3>
                <p className="mt-2 leading-relaxed text-carbon-soft/75">{t(`process.items.${key}.text`)}</p>
              </li>
            ))}
          </ol>
          <div className="mt-12 text-center">
            <Link
              to="/como-trabajamos"
              className="inline-flex items-center gap-1.5 font-semibold text-accent-text underline-offset-4 transition hover:underline"
            >
              {t('process.link')}
              <svg
                viewBox="0 0 24 24"
                className="h-4 w-4"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </Link>
          </div>
        </div>
      </section>

      {/* Lo transferible: capacidades probadas, no el producto */}
      <section className="relative bg-paper py-20">
        <div className="mx-auto max-w-4xl px-6 text-center">
          <span className="mx-auto mb-5 block h-1 w-12 bg-accent" aria-hidden="true" />
          <h2 className="text-balance text-3xl font-bold tracking-tight text-carbon">{t('capabilities.title')}</h2>
          <p className="mx-auto mt-4 max-w-2xl text-lg leading-relaxed text-carbon-soft/75">
            {t('capabilities.text')}
          </p>
          <ul className="mt-8 flex flex-wrap justify-center gap-2">
            {capabilities.map((item) => (
              <li
                key={item}
                className="rounded-full border border-carbon/15 bg-surface px-4 py-2 text-sm font-semibold text-carbon"
              >
                {item}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="relative bg-carbon py-20 text-paper">
        <div className="mx-auto max-w-4xl px-6 text-center">
          <span className="mx-auto mb-5 block h-1 w-12 bg-accent" aria-hidden="true" />
          <h2 className="text-balance text-3xl font-bold tracking-tight md:text-4xl">{t('cta.title')}</h2>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-paper/70">{t('cta.text')}</p>
          <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
            <Link
              to={APPLY_ROUTE.path}
              className="rounded-md bg-accent px-8 py-3 font-semibold text-on-accent shadow-lg shadow-accent/20 transition hover:bg-accent/90"
            >
              {t('cta.primary')}
            </Link>
            <Link
              to="/servicios/software-a-la-medida"
              className="rounded-md border-2 border-paper/30 px-8 py-3 font-semibold text-paper transition hover:border-accent hover:text-accent-on-dark"
            >
              {t('cta.secondary')}
            </Link>
          </div>
          <p className="mt-6">
            <Link
              to="/servicios/inteligencia-artificial"
              className="font-semibold text-paper/80 underline decoration-accent/60 underline-offset-4 transition-colors hover:text-accent-on-dark"
            >
              {t('cta.also')}
            </Link>
          </p>
        </div>
      </section>
    </>
  );
}
