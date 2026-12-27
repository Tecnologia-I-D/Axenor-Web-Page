/**
 * Datos canónicos de Axenor Corporations S.A.S.
 * Única fuente de verdad para información de contacto, equipo y navegación.
 */

/**
 * Rutas del menú principal; la clave referencia common:nav.*
 * «Contacto» y el botón «Aplicar» llevan a la misma página: el formulario guiado y los
 * canales directos están unificados en /aplicar.
 */
export const NAV_ROUTES = [
  { path: '/', key: 'inicio' },
  { path: '/servicios', key: 'servicios' },
  { path: '/casos', key: 'casos' },
  { path: '/como-trabajamos', key: 'comoTrabajamos' },
  { path: '/nosotros', key: 'nosotros' },
] as const;

export const APPLY_ROUTE = { path: '/aplicar', key: 'aplicar' } as const;

export const CONTACT = {
  email: 'contact@axenorcorporations.com',
  phoneDisplay: '+57 314 814 8026',
  phoneHref: 'tel:+573148148026',
  whatsappHref: 'https://wa.me/573148148026',
} as const;

/**
 * Sede de atención (la misma del Perfil de Negocio en Google). El domicilio
 * legal de la sociedad es otro y solo va en la política de privacidad.
 * Si cambia, cambie también el JSON-LD de index.html (Organization).
 * Dirección, horario y días confirmados por Tomás el 27-dic-2026.
 */
export const OFFICE = {
  street: 'Cl. 106 # 7A-19',
  district: 'Usaquén',
  city: 'Bogotá',
  region: 'Bogotá D.C.',
  postalCode: '110111',
  country: 'CO',
  opens: '07:00',
  closes: '20:00',
  days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
} as const;

export const COMPANY_LINKEDIN =
  'https://www.linkedin.com/company/axenorcorporations/';

export const COMPANY_INSTAGRAM = 'https://www.instagram.com/axenorcorp/';

/**
 * Retrato vertical 4:5 que llena la tarjeta de equipo: 900 × 1125 px y su versión a 450 px
 * (public/img/equipo). `focusX` es el punto horizontal de la cara (0–100): cuando la tarjeta
 * es más angosta que la foto, el recorte se centra ahí.
 */
export interface TeamPhoto {
  src: string;
  small: string;
  focusX: number;
}

const teamPhoto = (slug: string, focusX: number): TeamPhoto => ({
  src: `/img/equipo/${slug}-retrato.webp`,
  small: `/img/equipo/${slug}-retrato-450.webp`,
  focusX,
});

export interface TeamMember {
  name: string;
  /** Respaldo de la tarjeta cuando no hay foto. */
  initials: string;
  photo?: TeamPhoto;
  /** clave de rol en los recursos de i18n (about:team.roles.* y team.bios.*) */
  roleKey: 'ceo' | 'it' | 'legal';
  linkedin: string;
  /** Quien encabeza el equipo: va al centro de la fila en escritorio (Team.tsx). */
  lead?: boolean;
}

/**
 * En orden de lectura (móvil, tabulación y lectores de pantalla): el CEO
 * primero. En escritorio (3 columnas) la persona `lead` pasa al centro.
 */
export const TEAM: TeamMember[] = [
  {
    name: 'Nicolas Ardila Barrera',
    initials: 'NA',
    photo: teamPhoto('nicolas-ardila', 66),
    roleKey: 'ceo',
    linkedin: 'https://www.linkedin.com/in/nicolas-ardila-barrera-a79624330/',
    lead: true,
  },
  {
    name: 'Tomas Alberto Rodriguez Peña',
    initials: 'TR',
    photo: teamPhoto('tomas-rodriguez', 63),
    roleKey: 'it',
    linkedin: 'https://www.linkedin.com/in/tomasalbertorodriguez/',
  },
  {
    name: 'Martin Gonzalez',
    initials: 'MG',
    photo: teamPhoto('martin-gonzalez', 60),
    roleKey: 'legal',
    linkedin:
      'https://www.linkedin.com/in/martin-esteban-gonzalez-nu%C3%B1ez-09a912263/',
  },
];
