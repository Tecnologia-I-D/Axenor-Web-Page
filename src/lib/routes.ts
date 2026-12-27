import type { ServiceKey } from '../data/services';
import { DEFAULT_LANGUAGE, LANGUAGES, type Language } from '../i18n/config';
import ARTICLE_REGISTRY from '../data/articles.json';

/**
 * Páginas del sitio y su URL en cada idioma: español sin prefijo (las URLs de
 * siempre) e inglés bajo /en con slugs traducidos. Es la fuente única para el
 * router (App.tsx), los enlaces (LocalizedLink), el selector de idioma, el SEO
 * y las páginas que el build prerenderiza.
 */
const SITE_PAGES = [
  { id: 'home', paths: { es: '/', en: '/en' } },
  { id: 'services', paths: { es: '/servicios', en: '/en/services' } },
  { id: 'cases', paths: { es: '/casos', en: '/en/cases' } },
  { id: 'caseFaro', paths: { es: '/casos/faro', en: '/en/cases/faro' } },
  { id: 'caseAristo', paths: { es: '/casos/aristo', en: '/en/cases/aristo' } },
  {
    id: 'caseHosting',
    paths: {
      es: '/casos/autodiagnostico-emprendedores',
      en: '/en/cases/entrepreneur-self-assessment',
    },
  },
  { id: 'how', paths: { es: '/como-trabajamos', en: '/en/how-we-work' } },
  { id: 'about', paths: { es: '/nosotros', en: '/en/about' } },
  { id: 'apply', paths: { es: '/aplicar', en: '/en/apply' } },
  { id: 'glossary', paths: { es: '/glosario', en: '/en/glossary' } },
  { id: 'privacy', paths: { es: '/legal/privacidad', en: '/en/legal/privacy' } },
  { id: 'terms', paths: { es: '/legal/terminos', en: '/en/legal/terms' } },
  { id: 'insights', paths: { es: '/insights', en: '/en/insights' } },
  { id: 'problems', paths: { es: '/problemas', en: '/en/problems' } },
] as const satisfies readonly {
  id: string;
  paths: Record<Language, string>;
}[];

/**
 * URL retiradas y la página a la que llevan ahora. /contacto se unificó con
 * /aplicar (dic-2026): el formulario guiado y los canales directos viven en la
 * misma página. El 301 lo hace public/_redirects; el router (App.tsx) lo repite
 * para `vite dev` y `vite preview`, que no leen ese archivo. Al añadir una:
 * también en _redirects.
 */
export const RETIRED_PATHS: Readonly<Record<string, string>> = {
  '/contacto': '/aplicar',
  '/en/contact': '/en/apply',
};

/**
 * Artículos de /insights, del más reciente al más antiguo. El registro es
 * src/data/articles.json: `id` es la clave del artículo en insights.json
 * (título, descripción y tarjeta del índice) y el sufijo de su namespace
 * propio, `insight-<id>` (el cuerpo). Cada artículo se publica en los dos
 * idiomas con un slug propio en cada uno; las fechas van en ISO (AAAA-MM-DD)
 * y alimentan el JSON-LD Article.
 *
 * Artículo nuevo: no se escribe a mano. Los artículos esperan en insights/cola
 * y `npm run insights:publicar` pasa el siguiente: registro, textos, sitemap y
 * llms*.txt (insights/LEEME.md).
 */
export interface Article {
  id: string;
  slugs: Record<Language, string>;
  published: string;
  modified: string;
}

export const ARTICLES: readonly Article[] = ARTICLE_REGISTRY;

/** URL de un artículo en `lng`: /insights/<slug> o /en/insights/<slug>. */
export function articlePath(article: Article, lng: Language): string {
  return `${lng === 'en' ? '/en' : ''}/insights/${article.slugs[lng]}`;
}

const ARTICLE_PAGES = ARTICLES.map((article) => ({
  id: 'article' as const,
  article,
  paths: { es: articlePath(article, 'es'), en: articlePath(article, 'en') },
}));

/**
 * Slug de cada servicio en cada idioma. La página vive en /servicios/<slug> y
 * /en/services/<slug>; sus textos, en service.json (items.<clave>). Al cambiar
 * uno: public/sitemap.xml, llms.txt, index.html (JSON-LD) y _redirects.
 */
const SERVICE_SLUGS: Record<ServiceKey, Record<Language, string>> = {
  ai: { es: 'inteligencia-artificial', en: 'artificial-intelligence' },
  cybersecurity: { es: 'ciberseguridad', en: 'cybersecurity' },
  infrastructure: { es: 'infraestructura', en: 'infrastructure' },
  cloud: { es: 'cloud', en: 'cloud' },
  critical: { es: 'servicios-criticos', en: 'critical-services' },
  software: { es: 'software-a-la-medida', en: 'custom-software' },
};

/** URL de un servicio en `lng`: /servicios/<slug> o /en/services/<slug>. */
export function servicePath(service: ServiceKey, lng: Language): string {
  return `${lng === 'en' ? '/en/services' : '/servicios'}/${SERVICE_SLUGS[service][lng]}`;
}

const SERVICE_PAGES = (Object.keys(SERVICE_SLUGS) as ServiceKey[]).map((service) => ({
  id: 'service' as const,
  service,
  paths: { es: servicePath(service, 'es'), en: servicePath(service, 'en') },
}));

/**
 * Páginas por problema: dichas como las dice quien busca, y cada una lleva al
 * servicio que lo resuelve. Viven en /problemas/<slug> y /en/problems/<slug>;
 * sus textos, en problems.json (items.<clave>). Problema nuevo: entrada aquí y
 * en PROBLEM_SERVICE, `items.<clave>` en problems.json (es/en) y sus URL en
 * public/sitemap.xml y llms*.txt.
 */
const PROBLEM_SLUGS = {
  exposed: { es: 'no-sabemos-que-esta-expuesto', en: 'we-do-not-know-what-is-exposed' },
  aiPilot: { es: 'piloto-de-ia-que-no-llega-a-produccion', en: 'ai-pilot-stuck-before-production' },
  cloudBill: { es: 'la-factura-de-la-nube-no-deja-de-subir', en: 'cloud-bill-keeps-growing' },
  networkDown: { es: 'la-red-se-cae-y-nadie-sabe-por-que', en: 'network-keeps-going-down' },
  singlePerson: { es: 'un-sistema-critico-depende-de-una-persona', en: 'critical-system-depends-on-one-person' },
  spreadsheets: { es: 'la-operacion-vive-en-hojas-de-calculo', en: 'operations-run-on-spreadsheets' },
  proof: { es: 'un-cliente-pide-pruebas-de-seguridad', en: 'a-customer-asks-for-proof-of-security' },
  legacy: { es: 'un-sistema-heredado-que-nadie-se-atreve-a-tocar', en: 'a-legacy-system-nobody-dares-to-touch' },
  backups: { es: 'las-copias-de-seguridad-nunca-se-han-probado', en: 'backups-have-never-been-tested' },
  shadowAi: { es: 'el-equipo-usa-ia-sin-reglas', en: 'the-team-uses-ai-without-rules' },
  migration: { es: 'migrar-a-la-nube-sin-detener-la-operacion', en: 'migrating-to-the-cloud-without-stopping-operations' },
  outages: { es: 'nos-enteramos-de-las-caidas-por-los-clientes', en: 'we-find-out-about-outages-from-customers' },
} as const satisfies Record<string, Record<Language, string>>;

export type ProblemKey = keyof typeof PROBLEM_SLUGS;
export const PROBLEM_KEYS = Object.keys(PROBLEM_SLUGS) as ProblemKey[];

/** El servicio al que lleva cada problema. */
export const PROBLEM_SERVICE: Record<ProblemKey, ServiceKey> = {
  exposed: 'cybersecurity',
  aiPilot: 'ai',
  cloudBill: 'cloud',
  networkDown: 'infrastructure',
  singlePerson: 'critical',
  spreadsheets: 'software',
  proof: 'cybersecurity',
  legacy: 'software',
  backups: 'infrastructure',
  shadowAi: 'ai',
  migration: 'cloud',
  outages: 'critical',
};

/** URL de un problema en `lng`: /problemas/<slug> o /en/problems/<slug>. */
export function problemPath(problem: ProblemKey, lng: Language): string {
  return `${lng === 'en' ? '/en/problems' : '/problemas'}/${PROBLEM_SLUGS[problem][lng]}`;
}

const PROBLEM_PAGES = PROBLEM_KEYS.map((problem) => ({
  id: 'problem' as const,
  problem,
  paths: { es: problemPath(problem, 'es'), en: problemPath(problem, 'en') },
}));

export type ServicePage = (typeof SERVICE_PAGES)[number];
export type ProblemPage = (typeof PROBLEM_PAGES)[number];
export type ArticlePage = (typeof ARTICLE_PAGES)[number];
export type Page = (typeof SITE_PAGES)[number] | ServicePage | ArticlePage | ProblemPage;
export type PageId = Page['id'];

/** Todas las páginas: las del sitio, una por servicio y un artículo por entrada de ARTICLES. */
export const PAGES: readonly Page[] = [...SITE_PAGES, ...SERVICE_PAGES, ...ARTICLE_PAGES, ...PROBLEM_PAGES];

const EN_PREFIX = '/en';

/** Idioma de una URL: /en y /en/... son inglés; el resto, español. */
export function languageFromPath(pathname: string): Language {
  return pathname === EN_PREFIX || pathname.startsWith(`${EN_PREFIX}/`) ? 'en' : DEFAULT_LANGUAGE;
}

const PAGE_BY_PATH = new Map<string, Page>(
  PAGES.flatMap((page) => LANGUAGES.map((lng) => [page.paths[lng], page] as const)),
);

/** Página de una URL en cualquier idioma (tolera la barra final). */
export function findPage(pathname: string): Page | undefined {
  const normalized = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname;
  return PAGE_BY_PATH.get(normalized);
}

/** Artículo de una URL de /insights/<slug> (en cualquier idioma). */
export function findArticle(pathname: string): Article | undefined {
  const page = findPage(pathname);
  return page?.id === 'article' ? page.article : undefined;
}

/** Servicio de una URL de /servicios/<slug> (en cualquier idioma). */
export function findService(pathname: string): ServiceKey | undefined {
  const page = findPage(pathname);
  return page?.id === 'service' ? page.service : undefined;
}

/** Problema de una URL de /problemas/<slug> (en cualquier idioma). */
export function findProblem(pathname: string): ProblemKey | undefined {
  const page = findPage(pathname);
  return page?.id === 'problem' ? page.problem : undefined;
}

/**
 * Lleva una ruta interna (de cualquier idioma, con #hash o ?query opcionales)
 * a `lng`. Lo que no es una página conocida se devuelve igual.
 */
export function localizePath(to: string, lng: Language): string {
  const [, path, rest] = /^([^?#]*)(.*)$/.exec(to)!;
  const page = findPage(path);
  return page ? page.paths[lng] + rest : to;
}

/** La misma página en `lng`; para una URL desconocida (404), la home de ese idioma. */
export function alternatePath(pathname: string, lng: Language): string {
  return (findPage(pathname) ?? PAGES[0]).paths[lng];
}
