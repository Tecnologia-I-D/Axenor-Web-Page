import { useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Link } from '../components/ui/LocalizedLink';
import CTABanner from '../components/ui/CTABanner';
import ServicePhotoCard from '../components/ui/ServicePhotoCard';
import { APPLY_ROUTE } from '../data/company';
import { useLanguage } from '../hooks/useLanguage';
import { PROBLEM_KEYS, PROBLEM_SERVICE, findProblem, localizePath, problemPath } from '../lib/routes';
import { SITE } from '../lib/seo';

interface FaqItem {
  q: string;
  a: string;
}

/**
 * Página de un problema: /problemas/<slug> (y /en/problems/<slug>). Todas
 * montan este componente; el problema sale de la URL. Dice cómo se nota, por
 * dónde empezar y qué servicio lo resuelve. Textos en problems.json.
 */
export default function Problem() {
  const { pathname } = useLocation();
  // App.tsx solo monta esta página en las URL de los problemas.
  const key = findProblem(pathname)!;
  const lang = useLanguage();
  const service = PROBLEM_SERVICE[key];
  const { t } = useTranslation(['problems', 'services', 'common']);

  const signals = t(`items.${key}.signals`, { returnObjects: true }) as string[];
  const steps = t(`items.${key}.steps`, { returnObjects: true }) as string[];
  const faq = t(`items.${key}.faq`, { returnObjects: true }) as FaqItem[];
  const others = PROBLEM_KEYS.filter((other) => other !== key).slice(0, 3);

  const url = SITE + problemPath(key, lang);
  const hubUrl = SITE + localizePath('/problemas', lang);
  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { name: t('common:nav.inicio'), item: SITE + localizePath('/', lang) },
          { name: t('header.title'), item: hubUrl },
          { name: t(`items.${key}.name`), item: url },
        ].map((crumb, index) => ({ '@type': 'ListItem', position: index + 1, ...crumb })),
      },
      {
        '@type': 'FAQPage',
        '@id': `${url}#faq`,
        mainEntity: faq.map(({ q, a }) => ({
          '@type': 'Question',
          name: q,
          acceptedAnswer: { '@type': 'Answer', text: a },
        })),
      },
    ],
  };

  return (
    <>
      <section className="relative bg-paper px-6 pb-16 pt-32 lg:pt-36">
        <div className="mx-auto max-w-4xl">
          <nav aria-label={t('labels.breadcrumb')}>
            <ol className="flex flex-wrap items-center gap-2 text-sm">
              <li>
                <Link to="/problemas" className="font-semibold text-accent-text hover:underline">
                  {t('header.title')}
                </Link>
              </li>
              <li aria-hidden="true" className="text-carbon-soft/60">
                /
              </li>
              <li aria-current="page" className="text-carbon-soft">
                {t(`items.${key}.name`)}
              </li>
            </ol>
          </nav>
          <h1 className="mt-6 text-balance text-3xl font-bold tracking-tight text-carbon sm:text-4xl md:text-5xl md:leading-[1.1]">
            {t(`items.${key}.title`)}
          </h1>
          <p className="mt-6 max-w-3xl text-xl leading-relaxed text-carbon-soft">{t(`items.${key}.lead`)}</p>
          <div className="mt-8">
            <Link
              to={APPLY_ROUTE.path}
              className="inline-block rounded-md bg-accent px-8 py-3 font-semibold text-on-accent transition hover:bg-accent/90"
            >
              {t('labels.cta')}
            </Link>
          </div>
        </div>
      </section>

      {/* Cómo se nota: tres señales de una línea */}
      <section className="relative bg-paper pb-20">
        <div className="mx-auto max-w-6xl px-6">
          <h2 className="text-2xl font-bold tracking-tight text-carbon md:text-3xl">{t('labels.signals')}</h2>
          <ul className="mt-8 grid gap-8 md:grid-cols-3">
            {signals.map((signal) => (
              <li key={signal} className="border-t-2 border-carbon pt-5 text-lg leading-snug text-carbon">
                {signal}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Por dónde empezar y el servicio que lo resuelve */}
      <section className="relative bg-surface py-20">
        <div className="mx-auto grid max-w-6xl gap-12 px-6 lg:grid-cols-[1.6fr_1fr]">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-carbon md:text-3xl">{t('labels.steps')}</h2>
            <ol className="mt-8 space-y-6">
              {steps.map((step, index) => (
                <li key={step} className="flex items-start gap-5">
                  <span className="mt-0.5 font-mono text-sm font-semibold text-accent-text">{String(index + 1).padStart(2, '0')}</span>
                  <p className="text-lg leading-relaxed text-carbon-soft/90">{step}</p>
                </li>
              ))}
            </ol>
          </div>
          <aside>
            <h2 className="text-sm font-semibold text-carbon-soft/80">{t('labels.service')}</h2>
            <div className="mt-4 max-w-sm">
              <ServicePhotoCard
                service={service}
                name={t(`services:items.${service}.name`)}
                description={t(`items.${key}.serviceText`)}
                cta={t('labels.viewService')}
              />
            </div>
          </aside>
        </div>
      </section>

      {/* Preguntas: <details> nativo, con la respuesta siempre en el HTML */}
      <section className="relative bg-paper py-20">
        <div className="mx-auto max-w-3xl px-6">
          <h2 className="text-2xl font-bold tracking-tight text-carbon md:text-3xl">{t('labels.faq')}</h2>
          <div className="mt-8 border-t border-carbon/20">
            {faq.map(({ q, a }) => (
              <details key={q} className="group border-b border-carbon/20">
                <summary className="flex cursor-pointer list-none items-start justify-between gap-6 py-5 [&::-webkit-details-marker]:hidden">
                  <h3 className="text-lg font-semibold leading-snug text-carbon">{q}</h3>
                  <svg
                    viewBox="0 0 24 24"
                    className="mt-1 h-5 w-5 shrink-0 text-accent-text transition-transform group-open:rotate-45 motion-reduce:transition-none"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    aria-hidden="true"
                  >
                    <path d="M12 5v14M5 12h14" />
                  </svg>
                </summary>
                <p className="pb-6 leading-relaxed text-carbon-soft/90 sm:pr-10">{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Otros casos */}
      <section className="relative bg-surface py-20">
        <div className="mx-auto max-w-6xl px-6">
          <h2 className="text-2xl font-bold tracking-tight text-carbon md:text-3xl">{t('labels.more')}</h2>
          <ul className="mt-8 grid gap-6 md:grid-cols-3">
            {others.map((other) => (
              <li key={other}>
                <Link
                  to={problemPath(other, 'es')}
                  className="group flex h-full flex-col rounded-xl border border-carbon/10 bg-paper p-6 transition-colors hover:border-accent"
                >
                  <span className="text-lg font-semibold leading-snug text-carbon">{t(`items.${other}.title`)}</span>
                  <span className="mt-auto pt-5 text-sm font-semibold text-accent-text underline decoration-accent/40 underline-offset-4 transition-colors group-hover:decoration-accent">
                    {t('labels.view')}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <CTABanner secondary="how" />

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
    </>
  );
}
