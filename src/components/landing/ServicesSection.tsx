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
    <section id="servicios" className="nt-section py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="max-w-2xl">
          <span className="text-xs font-semibold uppercase tracking-wider nt-accent">
            Especialidades del taller
          </span>
          <h2 className="mt-2 text-3xl font-extrabold nt-title sm:text-4xl">
            ¿Qué reparamos en Nova Tec?
          </h2>
          <p className="mt-3 nt-muted">
            Cada equipo se revisa sin costo antes de darte un presupuesto exacto según el modelo y la falla.
          </p>
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-12">
          <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
            {SERVICES.map((service) => {
              const Icon = service.icon;
              return (
                <div key={service.title} className="nt-card p-5">
                  <div className="nt-icon-box h-11 w-11">
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="mt-4 text-lg font-bold nt-title">{service.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed nt-muted">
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