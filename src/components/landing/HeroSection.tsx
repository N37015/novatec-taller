import { MapPin, MessageCircle, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { OrderTracker } from '@/components/interactive/OrderTracker';
import { buildWhatsAppUrl, NOVATEC_INFO } from '@/lib/utils';
import { WhatsAppButton } from '@/components/ui/WhatsAppButton';

export function HeroSection() {
  const heroWhatsAppUrl = buildWhatsAppUrl(
    'Hola Nova Tec, tengo un equipo que necesita revisión.'
  );

  return (
    <section className="nt-hero-bg relative overflow-hidden py-12 sm:py-20">
      <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <div className="nt-badge">
            <MapPin className="h-3.5 w-3.5" />
            Unión Hidalgo, Ocozocoautla de Espinosa
          </div>

          <h1 className="mt-5 text-3xl font-extrabold leading-tight tracking-tight nt-title sm:text-5xl">
            Reparación electrónica, cómputo y{' '}
            <span className="nt-accent">soldadura con cautín</span>
          </h1>

          <p className="mt-4 text-base leading-relaxed nt-muted sm:text-lg">
            Servicio técnico especializado en celulares, laptops, PC, controles de consola y
            mantenimiento preventivo y correctivo en{' '}
            <strong className="nt-title">{NOVATEC_INFO.name}</strong>.
          </p>

          <div className="mt-6 space-y-2.5">
            <div className="flex items-center gap-2.5 text-sm nt-title">
              <CheckCircle2 className="h-5 w-5 shrink-0" style={{ color: 'var(--nt-whatsapp)' }} />
              <span>
                <strong>Revisión sin costo</strong> para diagnosticar tu equipo.
              </span>
            </div>
            <div className="flex items-center gap-2.5 text-sm nt-title">
              <ShieldCheck className="h-5 w-5 shrink-0 nt-accent" />
              <span>
                <strong>Garantía directa:</strong> reporta cualquier detalle el mismo día de entrega.
              </span>
            </div>
          </div>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
         <WhatsAppButton
          message="Hola Nova Tec, tengo un equipo que necesita revisión."
          className="px-6 py-3.5 text-base"
          iconClassName="h-5 w-5"
        >
          Escribir por WhatsApp
        </WhatsAppButton>

            <a
              href={NOVATEC_INFO.socials.googleMaps}
              className="nt-btn-secondary px-6 py-3.5 text-base"
            >
              <MapPin className="h-5 w-5 nt-accent" />
              Ver ubicación en Maps
            </a>
          </div>
        </div>

        <div id="rastrear" className="lg:col-span-6">
          <OrderTracker />
        </div>
      </div>
    </section>
  );
}