import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { applyConsent, hasCookieless, hasTracking, loadCloudflareBeacon, trackPageView } from '../../lib/tracking';
import CookieConsent from './CookieConsent';
import { usePrivacyStore } from '../../store/usePrivacyStore';

/**
 * Analítica consent-gated: carga trackers y registra páginas según los permisos
 * aceptados en usePrivacyStore.
 */
export default function Analytics() {
  // Solo los permisos que afectan a los trackers: cambiar otra preferencia
  // (p. ej. entrenamiento de IA) no vuelve a ejecutar los efectos.
  const analytics = usePrivacyStore((s) => Boolean(s.consent?.analytics));
  const ads = usePrivacyStore((s) => Boolean(s.consent?.ads));
  const undecided = usePrivacyStore((s) => s.consent === null);
  const europe = usePrivacyStore((s) => s.europe);
  const gpc = usePrivacyStore((s) => s.gpc);
  const [mounted, setMounted] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    setMounted(true);
  }, []);

  // Cada tracker se carga solo con su permiso (analítica o publicidad) y se apaga
  // si el visitante lo retira desde el Centro de privacidad.
  useEffect(() => {
    applyConsent({ analytics, ads });
  }, [analytics, ads]);

  // page_view en cada cambio de ruta y, cuando se concede un permiso, para la
  // ruta actual. trackPageView no repite la misma página en el mismo tracker.
  useEffect(() => {
    if (analytics || ads) trackPageView(pathname);
  }, [analytics, ads, pathname]);

  // Conteo de visitas sin cookies: siempre fuera de Europa; en Europa, solo con permiso.
  useEffect(() => {
    if (mounted && hasCookieless && (!europe || analytics)) loadCloudflareBeacon();
  }, [mounted, europe, analytics]);

  // Fuera de Europa, seguir navegando después de ver el aviso autoriza la
  // analítica (nunca la publicidad). El aviso debe llevar un momento a la vista,
  // y un clic dentro del propio aviso o del Centro de privacidad no cuenta.
  useEffect(() => {
    if (!mounted || !hasTracking || !undecided || europe || gpc) return;
    let seen = false;
    const wait = window.setTimeout(() => {
      seen = true;
    }, 1500);
    const { continueBrowsing } = usePrivacyStore.getState();
    const onScroll = () => {
      if (seen && window.scrollY > 300) continueBrowsing();
    };
    const onClick = (e: MouseEvent) => {
      if (seen && !(e.target instanceof Element && e.target.closest('[data-privacy]'))) continueBrowsing();
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('click', onClick);
    return () => {
      window.clearTimeout(wait);
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('click', onClick);
    };
  }, [mounted, undecided, europe, gpc]);

  // El aviso que quedó a la vista tras aceptar al navegar se retira al cambiar de página.
  useEffect(() => {
    usePrivacyStore.getState().noticeSeen();
  }, [pathname]);

  if (!mounted || !(hasTracking || (hasCookieless && europe))) return null;

  return <CookieConsent />;
}
