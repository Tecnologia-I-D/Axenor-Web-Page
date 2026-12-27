import { create } from 'zustand';
import { enEuropa } from '../lib/region';
import { applyConsent, clearTrackingCookies } from '../lib/tracking';

export interface PrivacyConsent {
  analytics: boolean;
  ads: boolean;
  aiTraining: boolean;
  /** Decisiones automatizadas (ADMT): va siempre con aiTraining. */
  admt: boolean;
  /** CCPA "No vender ni compartir": siempre lo contrario de `ads`. */
  doNotSellShare: boolean;
  /** true si la analítica se aceptó al seguir navegando, sin pulsar un botón. */
  implicit?: boolean;
}

export interface PrivacyState {
  /** null: el visitante aún no decidió (se muestra el banner). */
  consent: PrivacyConsent | null;
  /** El navegador envía Global Privacy Control: la publicidad queda apagada. */
  gpc: boolean;
  /** El visitante está en Europa: todo exige un sí expreso (lib/region.ts). */
  europe: boolean;
  /** El aviso sigue a la vista en esta página tras aceptar al navegar, para poder rechazar. */
  noticeVisible: boolean;
  isPrivacyCenterOpen: boolean;
  setConsent: (consent: PrivacyConsent) => void;
  /**
   * La persona siguió navegando después de ver el aviso. Fuera de Europa y sin
   * la señal GPC, eso autoriza la analítica; nunca la publicidad ni el uso de
   * datos para IA.
   */
  continueBrowsing: () => void;
  /** Al cambiar de página, el aviso que seguía a la vista se retira. */
  noticeSeen: () => void;
  updateConsent: (partial: Partial<PrivacyConsent>) => void;
  openPrivacyCenter: () => void;
  closePrivacyCenter: () => void;
  /**
   * Borra lo que el sitio guardó en ESTE navegador (preferencias y cookies de
   * analítica/publicidad) y revoca el consentimiento: el banner vuelve a salir.
   */
  clearBrowserData: () => void;
}

// Única clave propia del sitio que guarda datos del visitante. La de
// lib/chunkReload.ts (sessionStorage) es técnica y no se toca.
const CONSENT_KEY = 'axenor_privacy_consent';

/** Todo denegado: lo que rige mientras no hay decisión. */
export const DENIED_CONSENT: PrivacyConsent = {
  analytics: false,
  ads: false,
  aiTraining: false,
  admt: false,
  doNotSellShare: true,
};

function detectGpc(): boolean {
  try {
    // globalPrivacyControl aún no está en los tipos DOM de TypeScript.
    const nav = navigator as Navigator & { globalPrivacyControl?: boolean };
    return nav.globalPrivacyControl === true;
  } catch {
    return false;
  }
}

/**
 * Deja el consentimiento coherente: con GPC no hay publicidad, y "No vender ni
 * compartir" es siempre lo contrario de la publicidad.
 */
function normalize(consent: PrivacyConsent, gpc: boolean): PrivacyConsent {
  const ads = consent.ads && !gpc;
  return { ...consent, ads, doNotSellShare: !ads };
}

/** Consentimiento guardado; null si no hay o no se puede leer (o en el prerender). */
function readStoredConsent(): PrivacyConsent | null {
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(CONSENT_KEY) ?? 'null');
    if (!raw || typeof raw !== 'object') return null;
    const stored = raw as Record<string, unknown>;
    return {
      analytics: stored.analytics === true,
      ads: stored.ads === true,
      aiTraining: stored.aiTraining === true,
      admt: stored.admt === true,
      doNotSellShare: stored.doNotSellShare === true,
      ...(stored.implicit === true ? { implicit: true } : {}),
    };
  } catch {
    return null;
  }
}

function initialConsent(gpc: boolean): PrivacyConsent | null {
  const stored = readStoredConsent();
  if (stored) return normalize(stored, gpc);
  // GPC: el navegador ya pidió no vender ni compartir. Se respeta sin exigir un
  // clic en el banner (todo denegado). No se guarda, para que deje de aplicar
  // si el visitante desactiva la señal.
  return gpc ? DENIED_CONSENT : null;
}

const initialGpc = detectGpc();

function store(consent: PrivacyConsent): void {
  try {
    localStorage.setItem(CONSENT_KEY, JSON.stringify(consent));
  } catch {
    // Sin almacenamiento disponible: la decisión rige solo en esta visita.
  }
}

export const usePrivacyStore = create<PrivacyState>()((set, get) => ({
  consent: initialConsent(initialGpc),
  gpc: initialGpc,
  // En el prerender no hay navegador: se asume Europa (lo estricto) hasta leerlo.
  europe: typeof window === 'undefined' ? true : enEuropa(),
  noticeVisible: false,
  isPrivacyCenterOpen: false,

  // Decisión expresa: un botón del aviso o del Centro de privacidad.
  setConsent: (consent) => {
    const previous = get().consent;
    const explicit: PrivacyConsent = { ...consent };
    delete explicit.implicit;
    const next = normalize(explicit, get().gpc);
    store(next);
    // Al retirar un permiso que estaba dado se borran sus cookies, no solo se apagan.
    if ((previous?.analytics && !next.analytics) || (previous?.ads && !next.ads)) {
      applyConsent({ analytics: next.analytics, ads: next.ads });
      clearTrackingCookies();
    }
    set({ consent: next, noticeVisible: false });
  },

  continueBrowsing: () => {
    const { consent, europe, gpc } = get();
    if (consent !== null || europe || gpc) return;
    const next: PrivacyConsent = { ...DENIED_CONSENT, analytics: true, implicit: true };
    store(next);
    set({ consent: next, noticeVisible: true });
  },

  noticeSeen: () => {
    if (get().noticeVisible) set({ noticeVisible: false });
  },

  updateConsent: (partial) => {
    const next = { ...(get().consent ?? DENIED_CONSENT), ...partial };
    // "No vender ni compartir" por sí solo decide la publicidad; al revés lo
    // resuelve normalize() en setConsent.
    if (partial.doNotSellShare !== undefined && partial.ads === undefined) {
      next.ads = !partial.doNotSellShare;
    }
    get().setConsent(next);
  },

  openPrivacyCenter: () => set({ isPrivacyCenterOpen: true }),
  closePrivacyCenter: () => set({ isPrivacyCenterOpen: false }),

  clearBrowserData: () => {
    // Primero se apagan los trackers, para que no vuelvan a escribir cookies.
    applyConsent({ analytics: false, ads: false });
    clearTrackingCookies();
    try {
      localStorage.removeItem(CONSENT_KEY);
    } catch {
      // Sin almacenamiento disponible: no había nada guardado.
    }
    set({ consent: get().gpc ? DENIED_CONSENT : null, noticeVisible: false });
  },
}));
