import { useTranslation } from 'react-i18next';
import PageHeader from '../components/ui/PageHeader';
import SectionHeading from '../components/ui/SectionHeading';
import ApplyWizard from '../components/ui/ApplyWizard';
import ContactChannels from '../components/ui/ContactChannels';
import { useReveal } from '../hooks/useReveal';

const STEP_KEYS = ['review', 'conversation', 'proposal'] as const;

export default function Apply() {
  const { t } = useTranslation('apply');
  const steps = useReveal<HTMLDivElement>(0.1);

  return (
    <>
      <PageHeader title={t('header.title')} subtitle={t('header.subtitle')} />

      <section className="relative bg-paper py-20">
        <div className="mx-auto max-w-2xl px-6">
          <ApplyWizard />
        </div>

        {/* Canales directos: lo que antes era la página /contacto. El ancla (#contacto) es
            la misma en los dos idiomas; scroll-mt deja libre la barra fija. */}
        <div id="contacto" className="mx-auto mt-20 max-w-6xl scroll-mt-24 px-6">
          <h2 className="mb-8 text-center text-2xl font-semibold text-carbon">{t('channels.title')}</h2>
          <ContactChannels />
        </div>
      </section>

      {/* Proceso de selección */}
      <section className="relative bg-surface py-24">
        <div className="mx-auto max-w-6xl px-6">
          <SectionHeading title={t('steps.title')} />
          <div ref={steps.ref} className="grid gap-8 md:grid-cols-3">
            {STEP_KEYS.map((key, index) => (
              <article
                key={key}
                className={`rounded-xl bg-carbon p-8 text-paper shadow-lg transition-all duration-700 ease-out motion-reduce:transition-none ${
                  steps.visible
                    ? 'translate-y-0 opacity-100'
                    : 'translate-y-10 opacity-0 motion-reduce:translate-y-0 motion-reduce:opacity-100'
                }`}
                style={{ transitionDelay: `${index * 120}ms` }}
              >
                <span className="text-3xl font-bold text-accent-on-dark">{t(`steps.items.${key}.num`)}</span>
                <h3 className="mt-4 text-xl font-semibold">{t(`steps.items.${key}.title`)}</h3>
                <p className="mt-3 text-sm leading-relaxed text-paper/70">
                  {t(`steps.items.${key}.text`)}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
