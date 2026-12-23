import { useEffect, useRef, useState } from 'react';
import type { MouseEvent } from 'react';
import { useLocation } from 'react-router-dom';
import { Link, NavLink } from './LocalizedLink';
import { useTranslation } from 'react-i18next';
import { APPLY_ROUTE, NAV_ROUTES } from '../../data/company';
import LanguageSwitcher from './LanguageSwitcher';
import Logo from './Logo';

export default function Navbar() {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const { key: locationKey } = useLocation();

  // Layout no se desmonta al navegar, así que el menú se cierra con cualquier
  // navegación: atrás/adelante, selector de idioma, logo o enlaces. La key
  // cambia también al pulsar un enlace a la página en la que ya se está.
  useEffect(() => {
    setOpen(false);
  }, [locationKey]);

  // Con el menú abierto: Escape lo cierra y devuelve el foco al botón, y un
  // clic/tap fuera del header también lo cierra.
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || event.defaultPrevented) return;
      setOpen(false);
      // El foco vuelve al botón solo si estaba en el header (o en ningún
      // sitio): no se le quita a quien está en otra parte de la página.
      const active = document.activeElement;
      if (!active || active === document.body || headerRef.current?.contains(active)) {
        toggleRef.current?.focus();
      }
    };
    const onPointerDown = (event: PointerEvent) => {
      if (!headerRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('pointerdown', onPointerDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('pointerdown', onPointerDown);
    };
  }, [open]);

  // Cualquier enlace del header (logo, menú, idioma) cierra el menú al
  // instante: la navegación es una transición y la página nueva puede tardar
  // en cargar. El efecto de arriba cubre el resto de navegaciones.
  const closeOnLinkClick = (event: MouseEvent<HTMLElement>) => {
    if ((event.target as Element).closest('a')) setOpen(false);
  };

  // Cada enlace es una pastilla: la página activa queda marcada con un fondo
  // suave además del color, y el anillo de foco sigue la misma esquina.
  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `block whitespace-nowrap rounded-lg px-2.5 py-1.5 text-sm uppercase tracking-wider transition-colors hover:bg-paper/10 hover:text-accent-on-dark lg:px-2 lg:text-[13px] xl:px-3 xl:text-sm ${
      isActive ? 'bg-paper/10 text-accent-on-dark' : 'text-paper/80'
    }`;

  return (
    // Barra flotante con las esquinas de las tarjetas (rounded-2xl) en vez de
    // una franja de borde a borde. El margen superior (8 px) más el alto de la
    // barra (56 px) suman los 64 px de antes, así que los `scroll-mt-16` de las
    // secciones siguen cuadrando. El margen no intercepta clics: solo la barra.
    <header
      ref={headerRef}
      onClick={closeOnLinkClick}
      className="pointer-events-none fixed inset-x-0 top-0 z-50 px-3 pt-2 sm:px-4"
    >
      <div className="pointer-events-auto mx-auto max-w-6xl overflow-hidden rounded-2xl bg-carbon/95 shadow-lg shadow-carbon/25 ring-1 ring-paper/10 backdrop-blur">
        <nav className="flex h-14 items-center justify-between pl-5 pr-3 xl:pl-6 xl:pr-4">
          <Logo to="/" />

          <div className="hidden items-center gap-2 lg:flex xl:gap-4">
            <ul className="flex items-center gap-0.5 xl:gap-1">
              {NAV_ROUTES.map(({ path, key }) => (
                <li key={path}>
                  <NavLink to={path} end={path === '/'} className={linkClass}>
                    {t(`nav.${key}`)}
                  </NavLink>
                </li>
              ))}
            </ul>
            <Link
              to={APPLY_ROUTE.path}
              className="rounded-lg bg-accent px-4 py-2 text-sm font-semibold uppercase tracking-wider text-on-accent transition hover:bg-accent/90"
            >
              {t(`nav.${APPLY_ROUTE.key}`)}
            </Link>
            <LanguageSwitcher />
          </div>

          <button
            ref={toggleRef}
            type="button"
            className="rounded-lg p-2 text-paper transition-colors hover:bg-paper/10 lg:hidden"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? t('nav.closeMenu') : t('nav.openMenu')}
          >
            <svg
              viewBox="0 0 24 24"
              className="h-6 w-6"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            >
              {open ? (
                <path d="M6 6l12 12M18 6L6 18" />
              ) : (
                <path d="M4 7h16M4 12h16M4 17h16" />
              )}
            </svg>
          </button>
        </nav>

        {/* Siempre en el DOM (oculto con `hidden` cuando está cerrado) para que
            aria-controls del botón apunte a un elemento existente. Con altura
            máxima y scroll propio para móviles en horizontal. */}
        <div
          id="mobile-nav"
          hidden={!open}
          className="max-h-[calc(100dvh-5rem)] overflow-y-auto overscroll-contain border-t border-paper/10 px-3.5 pb-5 pt-3 lg:hidden"
        >
          <ul className="flex flex-col gap-1">
            {NAV_ROUTES.map(({ path, key }) => (
              <li key={path}>
                <NavLink to={path} end={path === '/'} className={linkClass}>
                  {t(`nav.${key}`)}
                </NavLink>
              </li>
            ))}
            <li className="mt-3 px-2.5">
              <Link
                to={APPLY_ROUTE.path}
                className="inline-block rounded-lg bg-accent px-4 py-2 text-sm font-semibold uppercase tracking-wider text-on-accent"
              >
                {t(`nav.${APPLY_ROUTE.key}`)}
              </Link>
            </li>
          </ul>
          <div className="mt-5 px-2.5">
            <LanguageSwitcher />
          </div>
        </div>
      </div>
    </header>
  );
}
