import { FARO_ASPECT, FARO_SCREEN_SIZE, faroScreen } from './faro';
import { TOOL_ASPECT, TOOL_COVER } from './autodiagnostico';
import type { ServiceKey } from './services';

interface ServiceCase {
  /** clave en cases.json (items.*) */
  key: 'faro' | 'hosting';
  to: string;
  image: string;
  size: { width: number; height: number };
  /** clase de proporción de la captura */
  aspect: string;
}

const FARO_CASE: ServiceCase = {
  key: 'faro',
  to: '/casos/faro',
  image: faroScreen('journey').src,
  size: FARO_SCREEN_SIZE,
  aspect: FARO_ASPECT,
};
const HOSTING_CASE: ServiceCase = {
  key: 'hosting',
  to: '/casos/autodiagnostico-emprendedores',
  image: TOOL_COVER.src,
  size: TOOL_COVER,
  aspect: TOOL_ASPECT,
};

/** Caso publicado que respalda cada servicio (textos en cases.json). Sin caso, la página omite la sección. */
export const SERVICE_CASES: Partial<Record<ServiceKey, ServiceCase>> = {
  ai: FARO_CASE,
  software: FARO_CASE,
  cybersecurity: HOSTING_CASE,
  cloud: HOSTING_CASE,
};
