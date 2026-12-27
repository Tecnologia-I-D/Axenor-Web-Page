import { useTranslation } from 'react-i18next';
import { Link } from '../components/ui/LocalizedLink';
import CTABanner from '../components/ui/CTABanner';
import PageHeader from '../components/ui/PageHeader';
import { useLanguage } from '../hooks/useLanguage';
import { PROBLEM_KEYS, PROBLEM_SERVICE, localizePath, problemPath } from '../lib/routes';
import { SITE } from '../lib/seo';

/**
 * Índice de problemas: /problemas (src/lib/routes.ts, PROBLEM_SLUGS). La
 * persona encuentra su caso, dicho en sus palabras, y de ahí pasa al servicio.
 */
export default function Problems() {
  const { t } = useTranslation(['problems', 'services', 'common']);
  const lang = useLanguage();
  const pageUrl = SITE + localizePath('/problemas', lang);

  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        '@id': `${pageUrl}#page`,
        url: pageUrl,
        name: t('meta.title'),
        description: t('meta.description'),
        inLanguage: lang,
        publisher: { '@id': `${SITE}/#organization` },
        mainEntity: {
          '@type': 'ItemList',
          itemListElement: PROBLEM_KEYS.map((key, index) => ({
            '@type': 'ListItem',
            position: index + 1,
            name: t(`items.${key}.title`),
            url: SITE + problemPath(key, lang),
          })),
        },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { name: t('common:nav.inicio'), item: SITE + localizePath('/', lang) },
          { name: t('header.title'), item: pageUrl },
        ].map((crumb, index) => ({ '@type': 'ListItem', position: index + 1, ...crumb })),
      },
    ],
  };

  return (
    <>
      <PageHeader title={t('header.title')} subtitle={t('header.subtitle')} intro={t('header.intro')} />

      <section className="relative bg-paper py-20">
        <ul className="mx-auto grid max-w-6xl gap-8 px-6 md:grid-cols-2">
          {PROBLEM_KEYS.map((key) => (
            <li key={key}>
              <Link
                to={problemPath(key, 'es')}
                className="group flex h-full flex-col rounded-xl border border-carbon/10 bg-surface p-8 transition-colors hover:border-accent"
              >
                <span className="text-sm font-semibold text-accent-text">{t(`services:items.${PROBLEM_SERVICE[key]}.name`)}</span>
                <span className="mt-3 text-2xl font-bold leading-snug tracking-tight text-carbon">{t(`items.${key}.title`)}</span>
                <span className="mt-4 leading-relaxed text-carbon-soft/85">{t(`items.${key}.lead`)}</span>
                <span className="mt-auto pt-6 font-semibold text-accent-text underline decoration-accent/40 underline-offset-4 transition-colors group-hover:decoration-accent">
                  {t('labels.view')}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <CTABanner secondary="how" />

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
    </>
  );
}
