import { useTranslation } from 'react-i18next';
import { useLanguage } from '../../hooks/useLanguage';
import { localizePath } from '../../lib/routes';
import { SITE } from '../../lib/seo';

interface CaseSchemaProps {
  /** Ruta canónica en español (p. ej. '/casos/faro'). */
  path: string;
  name: string;
  description: string;
}

/** JSON-LD de un caso: CreativeWork ligado a la organización + BreadcrumbList. */
export default function CaseSchema({ path, name, description }: CaseSchemaProps) {
  const lang = useLanguage();
  const { t } = useTranslation(['cases', 'common']);
  const url = SITE + localizePath(path, lang);

  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CreativeWork',
        '@id': `${url}#case`,
        name,
        description,
        url,
        inLanguage: lang,
        creator: { '@id': `${SITE}/#organization` },
        isPartOf: { '@id': `${SITE}/#website` },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { name: t('nav.inicio', { ns: 'common' }), item: SITE + localizePath('/', lang) },
          { name: t('header.title'), item: SITE + localizePath('/casos', lang) },
          { name, item: url },
        ].map((crumb, index) => ({ '@type': 'ListItem', position: index + 1, ...crumb })),
      },
    ],
  };

  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />;
}
