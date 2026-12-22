import type { Language } from '../i18n/config';

/** Listado de los 6 servicios oficiales de Axenor (claves de i18n services:items.*). */
export const SERVICE_KEYS = [
  'ai',
  'cybersecurity',
  'infrastructure',
  'cloud',
  'critical',
  'software',
] as const;

export type ServiceKey = (typeof SERVICE_KEYS)[number];

/** Anchors estables (en español) de cada tarjeta en /servicios: hay enlaces externos que los usan. */
export const SERVICE_ANCHORS: Record<ServiceKey, string> = {
  ai: 'inteligencia-artificial',
  cybersecurity: 'ciberseguridad',
  infrastructure: 'infraestructura',
  cloud: 'cloud',
  critical: 'servicios-criticos',
  software: 'solucion-software',
};

/** Imágenes de cada servicio (public/img/servicios): portada en dos anchos y recorte 4:3 para tarjetas, también en dos. */
export function servicePhoto(key: ServiceKey): { large: string; small: string; card: string; cardSmall: string } {
  const base = `/img/servicios/${key}`;
  return {
    large: `${base}-1600.webp`,
    small: `${base}-900.webp`,
    card: `${base}-card.webp`,
    cardSmall: `${base}-card-480.webp`,
  };
}

/** Imagen 1200×630 que sale al compartir la página del servicio (og:image); lleva texto, por eso va por idioma. */
export function serviceShareImage(key: ServiceKey, lng: Language): string {
  return `/img/servicios/og-${key}-${lng}.jpg`;
}
