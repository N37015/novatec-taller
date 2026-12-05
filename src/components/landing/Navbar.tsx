import Link from 'next/link';
import { WhatsAppButton } from '@/components/ui/WhatsAppButton';
import { Cpu, MessageCircle } from 'lucide-react';
import { buildWhatsAppUrl, NOVATEC_INFO } from '@/lib/utils';

export function Navbar() {
  const quickChatUrl = buildWhatsAppUrl(
    'Hola Nova Tec, me gustaría pedir información sobre una reparación.'
  );

  return (
    <header className="nt-navbar">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="nt-icon-box h-10 w-10">
            <Cpu className="h-6 w-6" />
          </div>
          <div>
            <span className="block text-lg font-extrabold tracking-tight nt-title">
              {NOVATEC_INFO.name}
            </span>
            <span className="block text-[11px] font-medium nt-muted">
              Unión Hidalgo · Ocozocoautla
            </span>
          </div>
        </Link>

        <nav className="hidden items-center gap-6 text-sm font-medium md:flex">
          <a href="#servicios" className="nt-nav-link">
            Servicios
          </a>
          <a href="#cotizar" className="nt-nav-link">
            Cotizar
          </a>
          <a href="#trabajos" className="nt-nav-link">
            Antes y Después
          </a>
          <a href="#horarios" className="nt-nav-link">
            Horarios y Ubicación
          </a>
        </nav>

     <WhatsAppButton message="Hola Nova Tec, me gustaría pedir información sobre una reparación.">
     WhatsApp
     </WhatsAppButton>
      </div>
    </header>
  );
}