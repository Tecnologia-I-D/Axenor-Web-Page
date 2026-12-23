import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import BrowserFrame from '../ui/BrowserFrame';
import SectionHeading from '../ui/SectionHeading';
import {
  ARISTO_ASPECT,
  ARISTO_SCREENS,
  ARISTO_SCREEN_SIZE,
  aristoScreen,
  type AristoScreenKey,
} from '../../data/aristo';

/** Una sola captura de Aristo en su marco (cabecera del caso, sin interacción). */
export function AristoShot({ screen, className }: { screen: AristoScreenKey; className?: string }) {
  const { t } = useTranslation('aristo');

  return (
    <BrowserFrame label={t('frame.label')} className={className}>
      <img
        src={aristoScreen(screen).src}
        width={ARISTO_SCREEN_SIZE.width}
        height={ARISTO_SCREEN_SIZE.height}
        alt={t(`screens.${screen}.alt`)}
        decoding="async"
        className="block h-auto w-full"
      />
    </BrowserFrame>
  );
}

/**
 * Recorrido por las pantallas de Aristo: la lista de la izquierda elige la
 * captura del marco. Todas se apilan con proporción fija y la activa aparece
 * con un fundido, sin salto de layout. En móvil el marco va primero, para que
 * el cambio de captura quede a la vista al tocar la lista.
 */
export default function ScreenTour() {
  const { t } = useTranslation('aristo');
  const [active, setActive] = useState<AristoScreenKey>(ARISTO_SCREENS[0].key);

  return (
    <section id="pantallas" className="relative scroll-mt-16 bg-surface py-24">
      <div className="mx-auto max-w-6xl px-6">
        <SectionHeading title={t('tour.title')} subtitle={t('tour.subtitle')} />

        <div className="grid items-start gap-10 lg:grid-cols-[4fr_8fr]">
          <ul className="space-y-3">
            {ARISTO_SCREENS.map(({ key }) => (
              <li key={key}>
                <button
                  type="button"
                  onClick={() => setActive(key)}
                  aria-pressed={key === active}
                  className={`w-full rounded-lg border-l-4 bg-paper p-4 text-left transition ${
                    key === active ? 'border-accent shadow-md' : 'border-transparent hover:border-carbon/20'
                  }`}
                >
                  <span className="block font-semibold text-carbon">{t(`screens.${key}.title`)}</span>
                  <span className="mt-1 block text-sm leading-relaxed text-carbon-soft/75">
                    {t(`screens.${key}.text`)}
                  </span>
                </button>
              </li>
            ))}
          </ul>

          <BrowserFrame label={t('frame.label')} className="order-first lg:sticky lg:top-24 lg:order-none">
            <div className={`relative ${ARISTO_ASPECT} bg-paper`} aria-live="polite">
              {ARISTO_SCREENS.map(({ key, src }) => {
                const on = key === active;
                return (
                  <img
                    key={key}
                    src={src}
                    width={ARISTO_SCREEN_SIZE.width}
                    height={ARISTO_SCREEN_SIZE.height}
                    alt={on ? t(`screens.${key}.alt`) : ''}
                    aria-hidden={!on}
                    decoding="async"
                    loading={on ? 'eager' : 'lazy'}
                    className={`absolute inset-0 h-full w-full object-cover object-top transition-opacity duration-500 motion-reduce:transition-none ${
                      on ? 'opacity-100' : 'opacity-0'
                    }`}
                  />
                );
              })}
            </div>
          </BrowserFrame>
        </div>
      </div>
    </section>
  );
}
