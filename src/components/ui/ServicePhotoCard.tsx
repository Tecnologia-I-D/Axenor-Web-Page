import { Link } from './LocalizedLink';
import { servicePhoto, type ServiceKey } from '../../data/services';
import { servicePath } from '../../lib/routes';

interface ServicePhotoCardProps {
  service: ServiceKey;
  name: string;
  /** Con descripción es la tarjeta grande de /servicios; sin ella, la compacta de "Otros servicios". */
  description?: string;
  cta?: string;
}

/** Tarjeta con foto que enlaza a la página de un servicio. La foto es decorativa: el nombre ya es el enlace. */
export default function ServicePhotoCard({ service, name, description, cta }: ServicePhotoCardProps) {
  const photo = servicePhoto(service);

  return (
    <Link to={servicePath(service, 'es')} className="group flex h-full flex-col">
      <span className="block overflow-hidden rounded-xl">
        <img
          src={photo.card}
          srcSet={`${photo.cardSmall} 480w, ${photo.card} 800w`}
          sizes={
            description
              ? '(min-width: 1024px) 352px, (min-width: 768px) 45vw, calc(100vw - 48px)'
              : '(min-width: 1024px) 205px, 45vw'
          }
          width={800}
          height={600}
          loading="lazy"
          alt=""
          className="aspect-[4/3] w-full object-cover transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
        />
      </span>
      {description ? (
        <>
          <h2 className="mt-5 text-2xl font-bold tracking-tight text-carbon">{name}</h2>
          <p className="mt-2 flex-1 leading-relaxed text-carbon-soft/85">{description}</p>
          {cta && (
            <span className="mt-4 font-semibold text-accent-text underline decoration-accent/40 underline-offset-4 transition-colors group-hover:decoration-accent">
              {cta}
            </span>
          )}
        </>
      ) : (
        <span className="mt-3 font-semibold leading-snug text-carbon transition-colors group-hover:text-accent-text">
          {name}
        </span>
      )}
    </Link>
  );
}
