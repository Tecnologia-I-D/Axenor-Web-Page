import { useTranslation } from 'react-i18next';
import PageHeader from '../components/ui/PageHeader';
import CTABanner from '../components/ui/CTABanner';
import ServicePhotoCard from '../components/ui/ServicePhotoCard';
import { SERVICE_ANCHORS, SERVICE_KEYS } from '../data/services';

/** Índice de servicios: foto, una frase y enlace. El detalle vive en la página de cada uno (Service.tsx). */
export default function Services() {
  const { t } = useTranslation('services');

  return (
    <>
      <PageHeader
        title={t('header.title')}
        subtitle={t('header.subtitle')}
        intro={t('header.intro')}
      />

      <section className="relative bg-paper py-20">
        <ul className="mx-auto grid max-w-6xl gap-x-8 gap-y-14 px-6 md:grid-cols-2 lg:grid-cols-3">
          {SERVICE_KEYS.map((key) => (
            <li key={key} id={SERVICE_ANCHORS[key]} className="scroll-mt-24">
              <ServicePhotoCard
                service={key}
                name={t(`items.${key}.name`)}
                description={t(`items.${key}.tagline`)}
                cta={t('labels.view')}
              />
            </li>
          ))}
        </ul>
      </section>

      {/* Cómo empezamos */}
      <section className="relative bg-surface py-20">
        <div className="mx-auto max-w-3xl px-6 text-center">
          <span className="mx-auto mb-5 block h-1 w-12 bg-accent" aria-hidden="true" />
          <h2 className="text-3xl font-bold tracking-tight text-carbon">{t('pricing.title')}</h2>
          <p className="mt-5 text-lg leading-relaxed text-carbon-soft/80">{t('pricing.text')}</p>
        </div>
      </section>

      <CTABanner secondary="how" />
    </>
  );
}
