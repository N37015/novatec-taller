import { MapPin, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { WhatsAppIcon } from '@/components/icons/WhatsAppIcon';
import { OrderTracker } from '@/components/interactive/OrderTracker';
import { buildWhatsAppUrl, NOVATEC_INFO } from '@/lib/utils';

export function HeroSection() {
  const heroWhatsAppUrl = buildWhatsAppUrl(
    'Hola Nova Tec, tengo un equipo que necesita revisión.'
  );

  return (
    <section className="nt-section py-5 sm:py-16 lg:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid gap-5 lg:grid-cols-12 lg:items-center lg:gap-10">
          {/* Columna izquierda: título y botones */}
          <div className="lg:col-span-7">
            <div className="nt-badge inline-flex items-center gap-1.5 text-[11px] sm:text-xs">
              <MapPin className="h-3.5 w-3.5 shrink-0 nt-accent" />
              <span>Ocozocoautla de Espinosa, Chis.</span>
            </div>

            <h1 className="mt-2.5 text-2xl font-extrabold leading-tight tracking-tight nt-title sm:mt-4 sm:text-4xl lg:text-5xl">
              Reparación de celulares, computadoras y controles
            </h1>

            <p className="mt-2 text-xs leading-relaxed nt-muted sm:mt-4 sm:text-base">
              {NOVATEC_INFO.tagline} Diagnóstico sin costo y seguimiento en línea con tu folio.
            </p>

            <div className="mt-3.5 flex flex-wrap items-center gap-2 sm:mt-6 sm:gap-3">
              <a
                href={heroWhatsAppUrl}
                className="nt-btn-whatsapp px-4 py-2.5 text-xs sm:px-6 sm:py-3.5 sm:text-base"
              >
                <WhatsAppIcon className="h-4 w-4 sm:h-5 sm:w-5" />
                <span>Escribir por WhatsApp</span>
              </a>

              <a
                href="#cotizar"
                className="nt-btn-secondary px-3.5 py-2.5 text-xs sm:px-5 sm:py-3.5 sm:text-base"
              >
                Cotizar reparación
              </a>
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] nt-muted sm:mt-6 sm:text-xs">
              <span className="inline-flex items-center gap-1">
                <CheckCircle2
                  className="h-3.5 w-3.5 shrink-0"
                  style={{ color: 'var(--nt-whatsapp)' }}
                />
                Revisión sin costo
              </span>
              <span className="inline-flex items-center gap-1">
                <ShieldCheck className="h-3.5 w-3.5 shrink-0 nt-accent" />
                Garantía el mismo día de entrega
              </span>
            </div>
          </div>

          {/* Columna derecha: rastreador compacto con id="rastrear" */}
          <div id="rastrear" className="lg:col-span-5">
            <OrderTracker />
          </div>
        </div>
      </div>
    </section>
  );
}