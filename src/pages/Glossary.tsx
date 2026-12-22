import { useTranslation } from 'react-i18next';
import PageHeader from '../components/ui/PageHeader';
import CTABanner from '../components/ui/CTABanner';
import { Link } from '../components/ui/LocalizedLink';
import type { ServiceKey } from '../data/services';
import { useLanguage } from '../hooks/useLanguage';
import { localizePath, servicePath } from '../lib/routes';
import { SITE } from '../lib/seo';

interface GlossaryTerm {
  slug: string;
  term: string;
  category: string;
  short: string;
  body: string;
}

/** Servicio que trabaja con cada término (slug del glosario). Los términos del modelo de trabajo no llevan. */
const TERM_SERVICE: Record<string, ServiceKey> = {
  'piloto-a-produccion': 'ai',
  rag: 'ai',
  mlops: 'ai',
  'agentes-de-ia': 'ai',
  'zero-trust': 'cybersecurity',
  pentesting: 'cybersecurity',
  hardening: 'cybersecurity',
  siem: 'cybersecurity',
  soc: 'cybersecurity',
  iac: 'cloud',
  finops: 'cloud',
  'ci-cd': 'software',
  'strangler-pattern': 'software',
  'alta-disponibilidad': 'infrastructure',
  drp: 'critical',
  sla: 'critical',
  observabilidad: 'critical',
};

export default function Glossary() {
  const { t } = useTranslation(['glossary', 'services']);
  const categories = t('categories', { returnObjects: true }) as string[];
  const terms = t('terms', { returnObjects: true }) as GlossaryTerm[];
  const pageUrl = SITE + localizePath('/glosario', useLanguage());

  // JSON-LD DefinedTermSet: cada definición como entidad citable para buscadores
  // y motores de IA (consultas "qué es X / what is X").
  const termSet = {
    '@context': 'https://schema.org',
    '@type': 'DefinedTermSet',
    name: t('meta.title'),
    url: pageUrl,
    hasDefinedTerm: terms.map((term) => ({
      '@type': 'DefinedTerm',
      '@id': `${pageUrl}#${term.slug}`,
      name: term.term,
      description: term.short,
    })),
  };

  return (
    <>
      <PageHeader
        title={t('header.title')}
        subtitle={t('header.subtitle')}
        intro={t('header.intro')}
      />

      <section className="relative bg-paper pb-24">
        <div className="mx-auto max-w-4xl px-6">
          {categories.map((category) => {
            const items = terms.filter((term) => term.category === category);
            if (items.length === 0) return null;
            return (
              <div key={category} className="mb-16">
                <h2 className="mb-8 border-b border-carbon/10 pb-3 text-sm font-bold uppercase tracking-widest text-accent-text">
                  {category}
                </h2>
                <dl className="space-y-10">
                  {items.map((term) => (
                    <div key={term.slug} id={term.slug} className="scroll-mt-24">
                      <dt className="text-xl font-bold text-carbon">{term.term}</dt>
                      <dd className="mt-2 leading-relaxed text-carbon-soft/85">{term.short}</dd>
                      <dd className="mt-2 text-sm leading-relaxed text-carbon-soft/75">{term.body}</dd>
                      {TERM_SERVICE[term.slug] && (
                        <dd className="mt-3 text-sm text-carbon-soft/75">
                          {t('labels.service')}{' '}
                          <Link
                            to={servicePath(TERM_SERVICE[term.slug], 'es')}
                            className="font-semibold text-accent-text underline decoration-accent/40 underline-offset-4 transition-colors hover:decoration-accent"
                          >
                            {t(`services:items.${TERM_SERVICE[term.slug]}.name`)}
                          </Link>
                        </dd>
                      )}
                    </div>
                  ))}
                </dl>
              </div>
            );
          })}
        </div>
      </section>

      <CTABanner secondary="how" />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(termSet) }}
      />
    </>
  );
}
