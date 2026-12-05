import {
  Clock,
  MapPin,
  Phone,
  ShieldCheck,
  MessageCircle,
  ExternalLink,
} from 'lucide-react';
import { buildWhatsAppUrl, NOVATEC_INFO } from '@/lib/utils';
import { WhatsAppButton } from '@/components/ui/WhatsAppButton';

export function LocationAndRulesSection() {
  const whatsappUrl = buildWhatsAppUrl(
    'Hola Nova Tec, quisiera confirmar si se encuentran abiertos para llevar un equipo.'
  );

  return (
    <section id="horarios" className="nt-section py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid gap-8 lg:grid-cols-2">
          {/* Horarios y Ubicación */}
          <div className="nt-card p-6 sm:p-8">
            <div className="flex items-center gap-3">
              <div className="nt-icon-box h-11 w-11">
                <Clock className="h-6 w-6" />
              </div>
              <div>
                <h2 className="text-2xl font-bold nt-title">Horarios de atención</h2>
                <p className="text-sm nt-muted">Te esperamos en nuestro taller</p>
              </div>
            </div>

            <div className="nt-subcard mt-6 divide-y" style={{ borderColor: 'var(--nt-border)' }}>
              {NOVATEC_INFO.schedule.map((slot) => (
                <div
                  key={slot.days}
                  className="flex flex-col justify-between gap-1 px-4 py-3.5 sm:flex-row sm:items-center"
                >
                  <span className="font-semibold nt-title">{slot.days}</span>
                  <span
                    className="text-sm font-semibold"
                    style={{
                      color: slot.hours === 'Cerrado' ? 'var(--nt-danger)' : 'var(--nt-primary)',
                    }}
                  >
                    {slot.hours}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-6 space-y-3 text-sm nt-title">
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 nt-accent" />
                <span>{NOVATEC_INFO.address}</span>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="h-5 w-5 shrink-0" style={{ color: 'var(--nt-whatsapp)' }} />
                <span>{NOVATEC_INFO.phoneDisplay}</span>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href={NOVATEC_INFO.socials.googleMaps}
             
                className="nt-btn-primary px-4 py-2.5 text-sm"
              >
                <MapPin className="h-4 w-4" />
                Abrir en Google Maps
                <ExternalLink className="h-3.5 w-3.5" />
              </a>

             <WhatsAppButton
              variant="secondary"
              message="Hola Nova Tec, quisiera confirmar si se encuentran abiertos para llevar un equipo."
            >
              WhatsApp directo
            </WhatsAppButton>
            </div>
          </div>

          {/* Reglas del taller y Redes Sociales */}
          <div className="nt-card flex flex-col justify-between p-6 sm:p-8">
            <div>
              <div className="flex items-center gap-3">
                <div className="nt-icon-box h-11 w-11">
                  <ShieldCheck className="h-6 w-6" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold nt-title">Condiciones y garantía</h2>
                  <p className="text-sm nt-muted">Transparencia desde que recibimos tu equipo</p>
                </div>
              </div>

              <ul className="mt-6 space-y-4">
                {NOVATEC_INFO.policies.map((policy) => (
                  <li key={policy} className="nt-subcard p-4 text-sm leading-relaxed nt-title">
                    {policy}
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-8 border-t pt-6" style={{ borderColor: 'var(--nt-border)' }}>
              <p className="text-xs font-semibold uppercase tracking-wider nt-muted">
                Síguenos y contáctanos
              </p>
              <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
                <a
                  href={whatsappUrl}
            
                  className="nt-btn-secondary px-3 py-2.5 text-sm"
                >
                  WhatsApp
                </a>
                <a
                  href={NOVATEC_INFO.socials.facebook}
                  className="nt-btn-secondary px-3 py-2.5 text-sm"
                >
                  Facebook
                </a>
                <a
                  href={NOVATEC_INFO.socials.youtube}
              
                  className="nt-btn-secondary px-3 py-2.5 text-sm"
                >
                  YouTube
                </a>
                <a
                  href={NOVATEC_INFO.socials.googleMaps}
            
                  className="nt-btn-secondary px-3 py-2.5 text-sm"
                >
                  Maps
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}