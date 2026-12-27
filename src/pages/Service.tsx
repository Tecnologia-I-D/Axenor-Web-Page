import { useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Link } from '../components/ui/LocalizedLink';
import CTABanner from '../components/ui/CTABanner';
import ServicePhotoCard from '../components/ui/ServicePhotoCard';
import { ArticleBlockView, Inline } from '../components/insights/ArticleContent';
import { APPLY_ROUTE } from '../data/company';
import { SERVICE_CASES } from '../data/serviceCases';
import { SERVICE_KEYS, servicePhoto } from '../data/services';
import { useLanguage } from '../hooks/useLanguage';
import { plainText } from '../lib/insights';
import { PROBLEM_KEYS, PROBLEM_SERVICE, findService, localizePath, problemPath, servicePath } from '../lib/routes';
import { SITE } from '../lib/seo';

interface FaqItem {
  q: string;
  a: string;
}

interface ProcessStep {
  title: string;
  text: string;
}

/** Sección de profundidad: párrafos y, si hace falta, una lista. */
interface DepthSection {
  title: string;
  paragraphs: string[];
  list?: string[];
}

/**
 * Página de un servicio: /servicios/<slug> (y /en/services/<slug>). Todas
 * montan este componente; el servicio sale de la URL. Los textos propios van en
 * service.json (items.<clave>); capacidades y stack, en services.json, que
 * comparte con el índice /servicios.
 */
export default function Service() {
  const { pathname } = useLocation();
  // App.tsx solo monta esta página en las URL de los servicios.
  const key = findService(pathname)!;
  const lang = useLanguage();
  const caseStudy = SERVICE_CASES[key];
  const { t } = useTranslation(['service', 'services', 'cases', 'common', 'problems']);

  const name = t(`services:items.${key}.name`);
  const problems = t(`items.${key}.problems`, { returnObjects: true }) as string[];
  const bullets = t(`services:items.${key}.bullets`, { returnObjects: true }) as string[];
  const stack = t(`services:items.${key}.stack`, { returnObjects: true }) as string[];
  const faq = t(`items.${key}.faq`, { returnObjects: true }) as FaqItem[];
  const audience = t(`items.${key}.audience`, { returnObjects: true }) as string[];
  const process = t(`items.${key}.process`, { returnObjects: true }) as ProcessStep[];
  const depth = t(`items.${key}.depth`, { returnObjects: true }) as DepthSection[];
  const relatedProblems = PROBLEM_KEYS.filter((problem) => PROBLEM_SERVICE[problem] === key);

  const url = SITE + servicePath(key, lang);
  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Service',
        '@id': `${url}#service`,
        name,
        serviceType: name,
        description: t(`items.${key}.meta.description`),
        url,
        image: SITE + servicePhoto(key).large,
        provider: { '@id': `${SITE}/#organization` },
        areaServed: ['CO', 'US', 'Latin America'],
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { name: t('common:nav.inicio'), item: SITE + localizePath('/', lang) },
          { name: t('services:header.title'), item: SITE + localizePath('/servicios', lang) },
          { name, item: url },
        ].map((crumb, index) => ({ '@type': 'ListItem', position: index + 1, ...crumb })),
      },
      {
        '@type': 'FAQPage',
        '@id': `${url}#faq`,
        mainEntity: faq.map(({ q, a }) => ({
          '@type': 'Question',
          name: q,
          acceptedAnswer: { '@type': 'Answer', text: plainText(a) },
        })),
      },
    ],
  };

  const photo = servicePhoto(key);
  const others = SERVICE_KEYS.filter((other) => other !== key);

  return (
    <>
      {/* Hero: la mitad izquierda de cada imagen es fondo liso, ahí va el texto en escritorio */}
      <section className="relative bg-paper px-6 pb-12 pt-28 lg:pt-32">
        <div className="relative mx-auto max-w-7xl overflow-hidden rounded-2xl bg-surface lg:aspect-[2/1]">
          <img
            src={photo.large}
            srcSet={`${photo.small} 900w, ${photo.large} 1600w`}
            sizes="(min-width: 1328px) 1280px, 100vw"
            width={1600}
            height={900}
            alt={t(`items.${key}.imageAlt`)}
            fetchPriority="high"
            className="aspect-[4/3] w-full object-cover object-right lg:absolute lg:inset-0 lg:aspect-auto lg:h-full lg:object-[right_60%]"
          />
          <div
            className="absolute inset-y-0 left-0 hidden w-[48%] bg-gradient-to-r from-paper/90 via-paper/60 to-transparent lg:block"
            aria-hidden="true"
          />
          <div className="relative flex flex-col justify-center p-7 sm:p-10 lg:h-full lg:w-[44%] lg:py-8 lg:pl-14 lg:pr-0">
            <nav aria-label={t('labels.breadcrumb')}>
              <ol className="flex flex-wrap items-center gap-2 text-sm">
                <li>
                  <Link to="/servicios" className="font-semibold text-accent-text hover:underline">
                    {t('services:header.title')}
                  </Link>
                </li>
                <li aria-hidden="true" className="text-carbon-soft/60">
                  /
                </li>
                <li aria-current="page" className="text-carbon-soft">
                  {name}
                </li>
              </ol>
            </nav>
            <h1 className="mt-5 text-balance text-3xl font-bold tracking-tight text-carbon sm:text-4xl xl:text-[2.75rem] xl:leading-[1.12]">
              {t(`items.${key}.title`)}
            </h1>
            <p className="mt-5 text-lg leading-relaxed text-carbon-soft">{t(`items.${key}.lead`)}</p>
            <div className="mt-8">
              <Link
                to={APPLY_ROUTE.path}
                className="inline-block rounded-md bg-accent px-8 py-3 font-semibold text-on-accent transition hover:bg-accent/90"
              >
                {t('labels.cta')}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Cuándo tiene sentido: tres problemas de una línea */}
      <section className="relative bg-paper pb-20 pt-8">
        <div className="mx-auto max-w-6xl px-6">
          <h2 className="text-2xl font-bold tracking-tight text-carbon md:text-3xl">{t('labels.problems')}</h2>
          <ul className="mt-8 grid gap-8 md:grid-cols-3">
            {problems.map((problem) => (
              <li key={problem} className="border-t-2 border-carbon pt-5 text-lg leading-snug text-carbon">
                {problem}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Para quién es, y los casos frecuentes que llevan a este servicio */}
      <section className="relative bg-paper pb-20">
        <div className="mx-auto grid max-w-6xl gap-10 px-6 lg:grid-cols-[2fr_1fr]">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-carbon md:text-3xl">{t('labels.audience')}</h2>
            <ul className="mt-8 space-y-4">
              {audience.map((item) => (
                <li key={item} className="flex items-start gap-4 text-lg leading-relaxed text-carbon-soft/90">
                  <span className="mt-2.5 h-2 w-2 shrink-0 rotate-45 bg-accent" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
          {relatedProblems.length > 0 && (
            <div>
              <h2 className="text-sm font-semibold text-carbon-soft/80">{t('labels.related')}</h2>
              <ul className="mt-4 space-y-4">
                {relatedProblems.map((problem) => (
                  <li key={problem}>
                    <Link
                      to={problemPath(problem, 'es')}
                      className="group block rounded-xl border border-carbon/10 bg-surface p-5 transition-colors hover:border-accent"
                    >
                      <span className="block font-semibold leading-snug text-carbon">{t(`problems:items.${problem}.title`)}</span>
                      <span className="mt-3 inline-block text-sm font-semibold text-accent-text underline decoration-accent/40 underline-offset-4 transition-colors group-hover:decoration-accent">
                        {t('labels.viewProblem')}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </section>

      {/* Qué hacemos y con qué */}
      <section className="relative bg-surface py-20">
        <div className="mx-auto grid max-w-6xl gap-10 px-6 lg:grid-cols-[1fr_2fr]">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-carbon md:text-3xl">{t('labels.deliverables')}</h2>
            <h3 className="mt-8 text-sm font-semibold text-carbon-soft/80">{t('labels.stack')}</h3>
            <ul className="mt-3 flex flex-wrap gap-2">
              {stack.map((tech) => (
                <li
                  key={tech}
                  className="rounded-full border border-carbon/15 bg-paper px-3 py-1 text-xs font-semibold text-carbon-soft"
                >
                  {tech}
                </li>
              ))}
            </ul>
          </div>
          <ul className="space-y-5">
            {bullets.map((bullet) => (
              <li key={bullet} className="flex items-start gap-4 text-lg leading-relaxed text-carbon-soft/90">
                <span className="mt-2.5 h-2 w-2 shrink-0 rotate-45 bg-accent" aria-hidden="true" />
                <span>{bullet}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Cómo lo trabajamos: las cuatro fases del modelo, dichas para este servicio */}
      <section className="relative bg-paper py-20">
        <div className="mx-auto max-w-6xl px-6">
          <h2 className="text-2xl font-bold tracking-tight text-carbon md:text-3xl">{t('labels.process')}</h2>
          <p className="mt-3 text-carbon-soft/80">{t('labels.processLead')}</p>
          <ol className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {process.map((step, index) => (
              <li key={step.title} className="rounded-xl border-t-4 border-accent bg-surface p-6">
                <span className="text-sm font-semibold tabular-nums text-accent-text">{String(index + 1).padStart(2, '0')}</span>
                <h3 className="mt-2 text-lg font-bold text-carbon">{step.title}</h3>
                <p className="mt-2 leading-relaxed text-carbon-soft/85">{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* A fondo: lo que alguien quiere saber antes de escribir */}
      <section className="relative bg-surface py-20">
        <div className="mx-auto max-w-6xl px-6">
          <h2 className="text-2xl font-bold tracking-tight text-carbon md:text-3xl">{t('labels.depth')}</h2>
          <div className="mt-8 grid gap-6 md:grid-cols-2">
            {depth.map((section) => (
              <article key={section.title} className="rounded-xl bg-paper p-7 md:p-8">
                <h3 className="text-xl font-bold text-carbon">{section.title}</h3>
                <div className="mt-4 space-y-4 [&_li]:text-base [&_p]:text-base">
                  {section.paragraphs.map((paragraph) => (
                    <ArticleBlockView key={paragraph} block={paragraph} />
                  ))}
                  {section.list && <ArticleBlockView block={{ list: section.list }} />}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Caso que respalda el servicio, si hay uno publicado */}
      {caseStudy && (
        <section className="relative bg-paper py-20">
          <div className="mx-auto grid max-w-6xl items-center gap-10 px-6 lg:grid-cols-2">
            <img
              src={caseStudy.image}
              width={caseStudy.size.width}
              height={caseStudy.size.height}
              loading="lazy"
              alt={t(`cases:items.${caseStudy.key}.imageAlt`)}
              className={`${caseStudy.aspect} w-full rounded-xl border border-carbon/10 object-cover object-top`}
            />
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-carbon md:text-3xl">{t('labels.case')}</h2>
              <p className="mt-5 text-xl font-semibold text-carbon">{t(`cases:items.${caseStudy.key}.title`)}</p>
              <p className="mt-3 leading-relaxed text-carbon-soft/85">{t(`cases:items.${caseStudy.key}.text`)}</p>
              <Link
                to={caseStudy.to}
                className="mt-6 inline-block font-semibold text-accent-text underline decoration-accent/40 underline-offset-4 transition-colors hover:decoration-accent"
              >
                {t('labels.viewCase')}
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* Preguntas: <details> nativo, con la respuesta siempre en el HTML */}
      <section className={`relative py-20 ${caseStudy ? 'bg-surface' : 'bg-paper'}`}>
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
                <p className="pb-6 leading-relaxed text-carbon-soft/90 sm:pr-10">
                  <Inline text={a} />
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Otros servicios */}
      <section className={`relative py-20 ${caseStudy ? 'bg-paper' : 'bg-surface'}`}>
        <div className="mx-auto max-w-6xl px-6">
          <h2 className="text-2xl font-bold tracking-tight text-carbon md:text-3xl">{t('labels.more')}</h2>
          <ul className="mt-8 grid grid-cols-2 gap-6 lg:grid-cols-5">
            {others.map((other) => (
              <li key={other}>
                <ServicePhotoCard service={other} name={t(`services:items.${other}.name`)} />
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
