import { Smartphone, Laptop, Gamepad2, Flame, Wrench } from 'lucide-react';
import { QuickWhatsAppQuote } from '@/components/interactive/QuickWhatsAppQuote';
import { OrderTracker } from '@/components/interactive/OrderTracker';

const SERVICES = [
  { icon: Smartphone, label: 'Celulares' },
  { icon: Laptop, label: 'Computadoras y Laptops' },
  { icon: Gamepad2, label: 'Controles de consola' },
  { icon: Flame, label: 'Soldadura con cautín' },
  { icon: Wrench, label: 'Mantenimiento' },
];

export function ServicesSection() {
  return (
    <section id="servicios" className="nt-section py-8 sm:py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mx-auto mb-5 max-w-2xl text-center sm:mb-8">
          <span className="text-[11px] font-semibold uppercase tracking-wider nt-accent sm:text-xs">
            Especialidades del taller · Revisión sin costo
          </span>
          <h2 className="mt-1 text-2xl font-extrabold nt-title sm:text-3xl">
            ¿Qué reparamos en Nova Tec?
          </h2>

          {/* Especialidades compactas en una sola franja */}
          <div className="mt-3 flex flex-wrap justify-center gap-1.5 sm:gap-2">
            {SERVICES.map(({ icon: Icon, label }) => (
              <span
                key={label}
                className="nt-badge inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-medium sm:px-3 sm:py-1.5 sm:text-xs"
              >
                <Icon className="h-3.5 w-3.5 shrink-0 nt-accent" />
                <span>{label}</span>
              </span>
            ))}
          </div>
        </div>

        {/* Cotizador y rastreador juntos */}
        <div className="grid gap-4 sm:gap-6 lg:grid-cols-12 lg:items-start">
          <div id="cotizar" className="lg:col-span-7">
            <QuickWhatsAppQuote />
          </div>

          <div id="rastrear" className="lg:col-span-5">
            <OrderTracker />
          </div>
        </div>
      </div>
    </section>
  );
}