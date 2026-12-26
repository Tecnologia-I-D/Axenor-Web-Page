import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import LinkedInIcon from './LinkedInIcon';
import type { TeamMember } from '../../data/company';

/**
 * Alto de la tarjeta. En móvil y en escritorio ancho sigue la proporción 4:5 del retrato. Entre md y
 * xl las tres columnas son angostas y la biografía de la cara posterior necesita un alto fijo: ahí
 * la foto se recorta por los lados, centrada en la cara (`photo.focusX`).
 */
const CARD_SIZE = 'aspect-[4/5] md:aspect-auto md:h-[26rem] xl:h-auto xl:aspect-[4/5]';

interface TeamCardProps {
  member: TeamMember;
  visible: boolean;
  delay: number;
  /** Clases extra del contenedor (p. ej. orden en la grilla). */
  className?: string;
}

/**
 * Tarjeta de equipo con efecto flip 3D.
 * - Ratón: se voltea al pasar el cursor; el clic no hace nada (si alternara,
 *   un clic con el cursor encima la devolvería al frente).
 * - Táctil: se voltea al tocar (toggle). Se ignoran el pointerenter y el foco
 *   que el navegador emite en el mismo toque, que la volteaban y el clic la
 *   desvolteaba en seguida.
 * - Teclado: se voltea al enfocar (Tab) y Enter/Espacio alternan.
 * El contenido de ambas caras vive en el DOM (accesible e indexable).
 */
export default function TeamCard({ member, visible, delay, className = '' }: TeamCardProps) {
  const { t } = useTranslation('about');
  const [flipped, setFlipped] = useState(false);
  // Tipo del último puntero que tocó la tarjeta ('mouse' | 'touch' | 'pen').
  const pointerType = useRef<string>('');

  const role = t(`team.roles.${member.roleKey}`);
  const bio = t(`team.bios.${member.roleKey}`);

  return (
    <div
      className={`perspective ${CARD_SIZE} transition-all duration-700 ease-out motion-reduce:transition-none ${className} ${
        visible
          ? 'translate-y-0 opacity-100'
          : 'translate-y-10 opacity-0 motion-reduce:translate-y-0 motion-reduce:opacity-100'
      }`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      <div
        className={`flip-inner h-full w-full ${flipped ? 'is-flipped' : ''}`}
        onPointerDown={(e) => {
          pointerType.current = e.pointerType;
        }}
        onPointerEnter={(e) => {
          pointerType.current = e.pointerType;
          if (e.pointerType === 'mouse') setFlipped(true);
        }}
        onPointerLeave={(e) => {
          if (e.pointerType === 'mouse') setFlipped(false);
        }}
        onFocus={(e) => {
          // Solo el foco de teclado voltea; el de un clic o toque lo gestionan
          // los eventos de puntero. Se mira el elemento que recibe el foco (el
          // evento burbujea): si es el enlace de LinkedIn de la cara trasera,
          // p. ej. entrando con Shift+Tab, la tarjeta también se voltea.
          if ((e.target as Element).matches(':focus-visible')) setFlipped(true);
        }}
        onBlur={(e) => {
          // No desvoltear si el foco pasa a un elemento interno (p. ej. el
          // enlace de LinkedIn de la cara posterior): evita atrapar el teclado.
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setFlipped(false);
        }}
        onClick={(e) => {
          // detail === 0: clic sin puntero (lector de pantalla, teclado): siempre alterna.
          if (e.detail === 0 || pointerType.current !== 'mouse') setFlipped((v) => !v);
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setFlipped((v) => !v);
          }
        }}
        role="button"
        tabIndex={0}
        aria-pressed={flipped}
        aria-label={`${member.name} — ${role}`}
      >
        {/* Cara frontal: el retrato llena la tarjeta y el nombre va sobre un velo oscuro, abajo.
            Sin foto, las iniciales sobre el fondo carbon. */}
        <div className="flip-face absolute inset-0 overflow-hidden rounded-xl border border-carbon/10 bg-carbon shadow-sm">
          {member.photo ? (
            <img
              src={member.photo.src}
              srcSet={`${member.photo.small} 450w, ${member.photo.src} 900w`}
              sizes="(min-width: 1280px) 346px, (min-width: 768px) 30vw, 92vw"
              width={900}
              height={1125}
              loading="lazy"
              decoding="async"
              alt={t('team.photoAlt', { name: member.name })}
              className="absolute inset-0 h-full w-full object-cover"
              style={{ objectPosition: `${member.photo.focusX}% 0%` }}
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-carbon to-carbon-soft">
              <span className="text-5xl font-bold tracking-widest text-paper">{member.initials}</span>
            </div>
          )}
          <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-carbon/95 via-carbon/60 to-transparent" aria-hidden="true" />
          <div className="absolute inset-x-0 bottom-0 p-6 text-left">
            <h3 className="text-pretty text-xl font-semibold leading-snug text-paper">{member.name}</h3>
            <p className="mt-1 text-sm font-medium uppercase tracking-wide text-accent-on-dark">{role}</p>
            <span className="mt-3 inline-flex items-center gap-1.5 text-xs uppercase tracking-wider text-paper/75">
              <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M3 12a9 9 0 1 0 9-9" />
                <path d="M3 4v4h4" />
              </svg>
              {t('team.flipHint')}
            </span>
          </div>
        </div>

        {/* Cara posterior */}
        <div className="flip-back flip-face flex flex-col rounded-xl bg-carbon p-8 text-left text-paper shadow-lg">
          {/* <p>: el encabezado con el nombre ya está en la cara frontal */}
          <p className="text-lg font-semibold">{member.name}</p>
          <p className="mt-0.5 text-sm font-medium uppercase tracking-wide text-accent-on-dark">{role}</p>
          <p className="mt-4 flex-1 text-sm leading-relaxed text-paper/75">{bio}</p>
          <a
            href={member.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-paper/80 transition-colors hover:text-accent-on-dark"
          >
            <LinkedInIcon className="h-4 w-4" />
            {t('team.linkedin')}
          </a>
        </div>
      </div>
    </div>
  );
}
