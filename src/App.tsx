import { lazy, type ComponentType } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/layout/Layout';
import { LANGUAGES } from './i18n/config';
import { PAGES, RETIRED_PATHS, type PageId } from './lib/routes';

// Cada página es un chunk independiente (code-splitting por ruta).
const Home = lazy(() => import('./pages/Home'));
const Services = lazy(() => import('./pages/Services'));
const Service = lazy(() => import('./pages/Service'));
const Cases = lazy(() => import('./pages/Cases'));
const CaseFaro = lazy(() => import('./pages/CaseFaro'));
const CaseAristo = lazy(() => import('./pages/CaseAristo'));
const CaseHosting = lazy(() => import('./pages/CaseHosting'));
const HowWeWork = lazy(() => import('./pages/HowWeWork'));
const About = lazy(() => import('./pages/About'));
const Apply = lazy(() => import('./pages/Apply'));
const Glossary = lazy(() => import('./pages/Glossary'));
const PrivacyPolicy = lazy(() => import('./pages/PrivacyPolicy'));
const TermsAndConditions = lazy(() => import('./pages/TermsAndConditions'));
const Insights = lazy(() => import('./pages/Insights'));
const InsightArticle = lazy(() => import('./pages/InsightArticle'));
const Problems = lazy(() => import('./pages/Problems'));
const Problem = lazy(() => import('./pages/Problem'));
const NotFound = lazy(() => import('./pages/NotFound'));

// Cada página existe en los dos idiomas (src/lib/routes.ts): /servicios y
// /en/services montan el mismo componente; el idioma lo toma i18n de la URL.
const PAGE_COMPONENTS: Record<PageId, ComponentType> = {
  home: Home,
  services: Services,
  cases: Cases,
  caseFaro: CaseFaro,
  caseAristo: CaseAristo,
  caseHosting: CaseHosting,
  how: HowWeWork,
  about: About,
  apply: Apply,
  glossary: Glossary,
  privacy: PrivacyPolicy,
  terms: TermsAndConditions,
  insights: Insights,
  problems: Problems,
  // Todos los problemas montan el mismo componente; el problema sale de la URL.
  problem: Problem,
  // Todos los servicios montan el mismo componente; el servicio sale de la URL.
  service: Service,
  // Todos los artículos montan el mismo componente; el artículo sale de la URL.
  article: InsightArticle,
};

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        {PAGES.flatMap((page) => {
          const Page = PAGE_COMPONENTS[page.id];
          return LANGUAGES.map((lng) => (
            <Route key={page.paths[lng]} path={page.paths[lng]} element={<Page />} />
          ));
        })}
        {/* URL retiradas (p. ej. /contacto): llevan a su página nueva. */}
        {Object.entries(RETIRED_PATHS).map(([from, to]) => (
          <Route key={from} path={from} element={<Navigate to={to} replace />} />
        ))}
        {/* /en/... desconocido también cae aquí: NotFound sale en inglés. */}
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
