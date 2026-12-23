import { useLocation } from 'react-router-dom';
import { LANGUAGES } from '../../i18n/config';
import { useLanguage } from '../../hooks/useLanguage';
import { alternatePath } from '../../lib/routes';
import { Link } from './LocalizedLink';

/**
 * Enlaza la misma página en el otro idioma (/servicios <-> /en/services). El
 * cambio de idioma de i18next lo hace LanguageSync al cambiar la URL, y
 * `keepScroll` evita que ScrollManager suba al inicio: se sigue leyendo en el
 * mismo punto, como cuando el idioma no cambiaba la URL.
 */
export default function LanguageSwitcher() {
  const { pathname } = useLocation();
  const current = useLanguage();

  return (
    <div
      className="inline-flex items-center gap-1.5 rounded-lg border border-paper/15 py-1.5 pl-2.5 pr-3"
      role="group"
      aria-label="Idioma / Language"
    >
      {/* Globo: señala el selector de idioma sin depender de leer "ES / EN". */}
      <svg
        viewBox="0 0 24 24"
        className="h-4 w-4 shrink-0 text-paper/70"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        focusable="false"
      >
        <circle cx="12" cy="12" r="9" />
        <path d="M3 12h18" />
        <path d="M12 3c2.5 2.7 3.8 5.7 3.8 9s-1.3 6.3-3.8 9c-2.5-2.7-3.8-5.7-3.8-9S9.5 5.7 12 3z" />
      </svg>
      {LANGUAGES.map((lng, index) => (
        <span key={lng} className="flex items-center gap-1.5">
          {index > 0 && <span className="text-paper/30" aria-hidden="true">/</span>}
          <Link
            to={alternatePath(pathname, lng)}
            locale={lng}
            state={{ keepScroll: true }}
            lang={lng}
            hrefLang={lng}
            aria-current={current === lng ? 'true' : undefined}
            aria-label={lng === 'es' ? 'Español' : 'English'}
            className={`text-sm uppercase tracking-wider transition-colors hover:text-accent-on-dark ${
              current === lng ? 'font-semibold text-accent-on-dark' : 'text-paper/70'
            }`}
          >
            {lng}
          </Link>
        </span>
      ))}
    </div>
  );
}
