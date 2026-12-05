import Image from 'next/image';
import { Camera } from 'lucide-react';
import type { GalleryItem } from '@/types/workshop';

interface GallerySectionProps {
  items: GalleryItem[];
}

const CATEGORY_LABELS: Record<GalleryItem['category'], string> = {
  celular: 'Celular',
  computadora: 'Computadora',
  control: 'Control de consola',
  soldadura: 'Soldadura con cautín',
  mantenimiento: 'Mantenimiento',
};

export function GallerySection({ items }: GallerySectionProps) {
  return (
    <section id="trabajos" className="nt-section py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="max-w-2xl">
          <span className="text-xs font-semibold uppercase tracking-wider nt-accent">
            Evidencia de calidad
          </span>
          <h2 className="mt-2 text-3xl font-extrabold nt-title sm:text-4xl">
            Trabajos realizados: Antes y Después
          </h2>
          <p className="mt-3 nt-muted">
            Resultados reales de limpiezas internas, cambios de componentes y soldadura en nuestro taller.
          </p>
        </div>

        {items.length === 0 ? (
          <div className="nt-card mt-10 border-dashed p-10 text-center">
            <Camera className="mx-auto h-10 w-10 nt-muted" />
            <p className="mt-3 font-medium nt-title">
              Próximamente publicaremos fotos de nuestras reparaciones recientes.
            </p>
            <p className="mt-1 text-sm nt-muted">
              Sube tus primeros casos desde el panel de administración.
            </p>
          </div>
        ) : (
          <div className="mt-10 grid gap-8 md:grid-cols-2">
            {items.map((item) => (
              <article key={item.id} className="nt-card overflow-hidden">
                <div
                  className="grid grid-cols-2 gap-1.5 p-1.5"
                  style={{ backgroundColor: 'var(--nt-bg-page)' }}
                >
                  <div className="relative aspect-[4/3] overflow-hidden rounded-xl">
                    <Image
                      src={item.before_image_url}
                      alt={`Antes: ${item.title}`}
                      fill
                      sizes="(max-width: 768px) 50vw, 25vw"
                      className="object-cover"
                    />
                    <span
                      className="absolute left-2.5 top-2.5 rounded-md px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider text-white shadow"
                      style={{ backgroundColor: 'var(--nt-danger)' }}
                    >
                      Antes
                    </span>
                  </div>

                  <div className="relative aspect-[4/3] overflow-hidden rounded-xl">
                    <Image
                      src={item.after_image_url}
                      alt={`Después: ${item.title}`}
                      fill
                      sizes="(max-width: 768px) 50vw, 25vw"
                      className="object-cover"
                    />
                    <span
                      className="absolute left-2.5 top-2.5 rounded-md px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider text-white shadow"
                      style={{ backgroundColor: 'var(--nt-whatsapp)' }}
                    >
                      Después
                    </span>
                  </div>
                </div>

                <div className="p-5">
                  <span className="nt-badge">{CATEGORY_LABELS[item.category]}</span>
                  <h3 className="mt-2 text-lg font-bold nt-title">{item.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed nt-muted">{item.description}</p>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}