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

/** Fotos de cada servicio (public/img/servicios): hero en dos anchos y recorte 4:3 para tarjetas. */
export function servicePhoto(key: ServiceKey): { large: string; small: string; card: string } {
  const base = `/img/servicios/${key}`;
  return { large: `${base}-1600.webp`, small: `${base}-900.webp`, card: `${base}-card.webp` };
}
