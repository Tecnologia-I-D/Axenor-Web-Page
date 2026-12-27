/**
 * Metadatos SEO por ruta. Fuente única para dos consumidores:
 * - RouteSeo (cliente): reescribe el <head> al navegar.
 * - scripts/prerender.mjs (build): escribe el <head> de cada HTML prerenderizado.
 */
import { serviceShareImage } from '../data/services';
import type { Language } from '../i18n/config';
import { findPage, type Page, type PageId } from './routes';

export const SITE = 'https://web.axenorcorporations.com';

/** Imagen al compartir las páginas sin una propia; la española es la de index.html. */
export const DEFAULT_IMAGES: Record<Language, ShareImage> = {
  es: {
    path: '/og-es.jpg',
    alt: 'Axenor Corporations S.A.S: soluciones tecnológicas integrales desde Bogotá, Colombia.',
  },
  en: {
    path: '/og-en.jpg',
    alt: 'Axenor Corporations S.A.S: integral technology solutions from Bogotá, Colombia.',
  },
};

// En los títulos va el nombre comercial; el nombre legal queda para los textos legales.
const BRAND = 'Axenor Corporations';
const BRAND_SHORT = 'Axenor';
/** Largo del título que un buscador suele mostrar completo. */
const TITLE_MAX = 60;

/** Título con la marca al final. Si no cabe, la marca corta; si tampoco, el título solo. */
export function withBrand(raw: string): string {
  for (const brand of [BRAND, BRAND_SHORT]) {
    const full = `${raw} · ${brand}`;
    if (full.length <= TITLE_MAX) return full;
  }
  return raw;
}

const OG_LOCALES: Record<Language, string> = { es: 'es_CO', en: 'en_US' };

/** Imagen de 1200×630 (og:image y twitter:image). */
export interface ShareImage {
  path: string;
  alt: string;
}

export interface SeoInput {
  /** Título completo de la pestaña (ya con sufijo de marca si aplica). */
  title: string;
  description: string;
  /** Ruta canónica, empezando por '/'. */
  path: string;
  lang: Language;
  /** URL de la misma página en cada idioma (hreflang). Ausente en el 404 y en las páginas solo en español. */
  alternates?: Record<Language, string>;
  /** 404 y similares: no indexar. */
  noindex?: boolean;
  image: ShareImage;
  /** Artículo de /insights: og:type article y su fecha de publicación (ISO). */
  article?: { published: string; modified: string };
}

/**
 * Página -> namespace i18n. `key` es el prefijo cuando un namespace agrupa
 * varios documentos (p. ej. legal: privacidad/terminos). `bare` omite el
 * sufijo de marca en el título (la home ya lo lleva en su propio título).
 */
interface PageMeta {
  ns: string;
  key?: string;
  bare?: boolean;
}

const META: Record<Exclude<PageId, 'article' | 'service' | 'problem'>, PageMeta> = {
  home: { ns: 'home', bare: true },
  services: { ns: 'services' },
  how: { ns: 'how' },
  about: { ns: 'about' },
  apply: { ns: 'apply' },
  glossary: { ns: 'glossary' },
  privacy: { ns: 'legal', key: 'privacidad' },
  terms: { ns: 'legal', key: 'terminos' },
  cases: { ns: 'cases' },
  caseFaro: { ns: 'faro', key: 'case' },
  caseAristo: { ns: 'aristo' },
  caseHosting: { ns: 'hosting' },
  insights: { ns: 'insights' },
  problems: { ns: 'problems' },
};

/** Los artículos comparten namespace: sus textos SEO van en insights.json, bajo articles.<id>. */
function pageMeta(page: Page): PageMeta {
  if (page.id === 'article') return { ns: 'insights', key: `articles.${page.article.id}` };
  // Los servicios también: service.json, bajo items.<clave>.
  if (page.id === 'service') return { ns: 'service', key: `items.${page.service}` };
  // Y los problemas: problems.json, bajo items.<clave>.
  if (page.id === 'problem') return { ns: 'problems', key: `items.${page.problem}` };
  return META[page.id];
}

export function ogLocale(lng: Language): string {
  return OG_LOCALES[lng];
}

/** Namespace i18n con los textos SEO de la ruta (404: 'common'). */
export function routeNamespace(pathname: string): string {
  const page = findPage(pathname);
  return page ? pageMeta(page).ns : 'common';
}

/** `t` ya ligado al namespace de `routeNamespace(pathname)` y al idioma `lang`. */
export function routeSeo(pathname: string, t: (key: string) => string, lang: Language): SeoInput {
  const page = findPage(pathname);

  if (!page) {
    // Ruta desconocida (404): título genérico y noindex.
    return {
      title: withBrand(t('notFound.title')),
      description: t('notFound.text'),
      path: pathname,
      lang,
      noindex: true,
      image: DEFAULT_IMAGES[lang],
    };
  }

  const meta = pageMeta(page);
  const prefix = meta.key ? `${meta.key}.` : '';
  const rawTitle = t(`${prefix}meta.title`);
  return {
    title: meta.bare ? rawTitle : withBrand(rawTitle),
    description: t(`${prefix}meta.description`),
    path: page.paths[lang],
    lang,
    alternates: page.paths,
    image:
      page.id === 'service'
        ? { path: serviceShareImage(page.service, lang), alt: rawTitle }
        : DEFAULT_IMAGES[lang],
    ...(page.id === 'article' && {
      article: { published: page.article.published, modified: page.article.modified },
    }),
  };
}
