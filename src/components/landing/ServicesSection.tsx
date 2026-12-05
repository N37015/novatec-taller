import { Smartphone, Laptop, Gamepad2, Flame, Wrench } from 'lucide-react';
import { QuickWhatsAppQuote } from '@/components/interactive/QuickWhatsAppQuote';

const SERVICES = [
  {
    icon: Smartphone,
    title: 'Reparación de Celulares',
    description:
      'Cambio de pantallas, baterías, centros de carga, cámaras, bocinas y solución a fallas de encendido o software.',
  },
  {
    icon: Laptop,
    title: 'Computadoras y Laptops',
    description:
      'Optimización de velocidad, instalación de SSD y memoria RAM, formateo, respaldo de información y reparación de hardware.',
  },
  {
    icon: Gamepad2,
    title: 'Controles de Consola',
    description:
      'Solución a drift en joysticks (PS4, PS5, Xbox, Nintendo Switch), cambio de botones, membranas y puertos de carga.',
  },
  {
    icon: Flame,
    title: 'Soldadura con Cautín',
    description:
      'Reemplazo de puertos HDMI/USB, conectores internos, botones SMD y reconstrucción de pistas en placas electrónicas.',
  },
  {
    icon: Wrench,
    title: 'Mantenimiento Preventivo y Correctivo',
    description:
      'Limpieza interna profunda, eliminación de polvo y cambio de pasta térmica para evitar sobrecalentamiento y fallas.',
  },
];

export function ServicesSection() {
  return (
    <section id="servicios" className="nt-section py-8 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="max-w-2xl">
          <span className="text-[11px] font-semibold uppercase tracking-wider nt-accent sm:text-xs">
            Especialidades del taller
          </span>
          <h2 className="mt-1 text-2xl font-extrabold nt-title sm:mt-2 sm:text-4xl">
            ¿Qué reparamos en Nova Tec?
          </h2>
          <p className="mt-1.5 text-xs nt-muted sm:mt-3 sm:text-base">
            Cada equipo se revisa sin costo antes de darte un presupuesto exacto según el modelo y la falla.
          </p>
        </div>

        <div className="mt-5 grid gap-5 sm:mt-10 lg:grid-cols-12 lg:items-start lg:gap-8">
          <div className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:col-span-7">
            {SERVICES.map((service, index) => {
              const Icon = service.icon;
              const isLastOdd = index === SERVICES.length - 1;
              return (
                <div
                  key={service.title}
                  className={`nt-card p-3 sm:p-5 ${isLastOdd ? 'col-span-2 sm:col-span-1' : ''}`}
                >
                  <div className="nt-icon-box h-8 w-8 sm:h-11 sm:w-11">
                    <Icon className="h-4 w-4 sm:h-6 sm:w-6" />
                  </div>
                  <h3 className="mt-2 text-xs font-bold leading-snug nt-title sm:mt-4 sm:text-lg">
                    {service.title}
                  </h3>
                  <p className="mt-1 line-clamp-3 text-[11px] leading-snug nt-muted sm:mt-2 sm:line-clamp-none sm:text-sm sm:leading-relaxed">
                    {service.description}
                  </p>
                </div>
              );
            })}
          </div>

          <div id="cotizar" className="lg:col-span-5">
            <QuickWhatsAppQuote />
          </div>
        </div>
      </div>
    </section>
  );
}