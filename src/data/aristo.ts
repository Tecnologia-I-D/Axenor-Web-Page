/**
 * Aristo: plataforma de autodiagnóstico ISO 15189:2022 para laboratorios
 * clínicos, diseñada y construida por Axenor para Aristo (cliente, ver
 * data/clients.ts). Las capturas se tomaron en un entorno local con un
 * laboratorio de demostración; ninguna muestra datos reales. Textos en i18n
 * aristo:*.
 */

export const ARISTO_SCREENS = [
  { key: 'results', src: '/proyectos/aristo/resultados.webp' },
  { key: 'assessment', src: '/proyectos/aristo/autoevaluacion.webp' },
  { key: 'dashboard', src: '/proyectos/aristo/panel.webp' },
  { key: 'site', src: '/proyectos/aristo/inicio.webp' },
  { key: 'english', src: '/proyectos/aristo/ingles.webp' },
] as const satisfies readonly { key: string; src: string }[];

export type AristoScreenKey = (typeof ARISTO_SCREENS)[number]['key'];

/** Mismo tamaño que las capturas de Faro (1140×860): las tarjetas del índice comparten proporción. */
export const ARISTO_SCREEN_SIZE = { width: 1140, height: 860 } as const;

/** Clase de Tailwind con la proporción de las capturas (1140/860 = 57/43). */
export const ARISTO_ASPECT = 'aspect-[57/43]';

/** Cifras tomadas de la documentación técnica del proyecto (dic-2026). */
export const ARISTO_METRICS = [
  { key: 'requirements', value: '208' },
  { key: 'questions', value: '40' },
  { key: 'dependencies', value: '156' },
  { key: 'chapters', value: '5' },
  { key: 'languages', value: '2' },
  { key: 'services', value: '7' },
] as const;

export const ARISTO_STACK = [
  'Next.js 16',
  'React 19',
  'TypeScript',
  'PostgreSQL · Prisma',
  'Auth.js',
  'Tailwind CSS',
  'Google Cloud Run',
  'Cloud SQL',
  'Vertex AI · Gemini',
  'Cloud Tasks',
  'Secret Manager',
];

export function aristoScreen(key: AristoScreenKey) {
  return ARISTO_SCREENS.find((s) => s.key === key)!;
}
