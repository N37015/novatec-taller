'use client';

import { useEffect, useState } from 'react';
import { Cpu } from 'lucide-react';
import { WhatsAppIcon } from '@/components/icons/WhatsAppIcon';
import { buildWhatsAppUrl, NOVATEC_INFO } from '@/lib/utils';

const SECTIONS = [
  { id: 'rastrear', label: 'Rastrear folio', mobileLabel: 'Rastrear' },
  { id: 'servicios', label: 'Servicios', mobileLabel: 'Servicios' },
  { id: 'cotizar', label: 'Cotizar', mobileLabel: 'Cotizar' },
  { id: 'trabajos', label: 'Antes y Después', mobileLabel: 'Trabajos' },
  { id: 'horarios', label: 'Horarios y Ubicación', mobileLabel: 'Ubicación' },
] as const;

export function Navbar() {
  const [activeId, setActiveId] = useState<string>('rastrear');

  const quickChatUrl = buildWhatsAppUrl(
    'Hola Nova Tec, me gustaría pedir información sobre una reparación.'
  );

  useEffect(() => {
    const handleScroll = () => {
      const scrollPosition = window.scrollY + 130;

      for (let i = SECTIONS.length - 1; i >= 0; i--) {
        const el = document.getElementById(SECTIONS[i].id);
        if (el) {
          const top = el.getBoundingClientRect().top + window.scrollY;
          if (scrollPosition >= top) {
            setActiveId(SECTIONS[i].id);
            break;
          }
        }
      }
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header
      className="sticky top-0 z-50 border-b backdrop-blur-md"
      style={{
        backgroundColor: 'var(--nt-bg-surface)',
        borderColor: 'var(--nt-border)',
      }}
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* Fila principal: Logo + enlaces en PC + botón WhatsApp */}
        <div className="flex items-center justify-between gap-3 py-2.5 sm:py-3.5">
          <a href="#" className="flex items-center gap-2">
            <div className="nt-icon-box h-8 w-8 sm:h-9 sm:w-9">
              <Cpu className="h-4 w-4 sm:h-5 sm:w-5" />
            </div>
            <span className="text-base font-extrabold tracking-tight nt-title sm:text-lg">
              {NOVATEC_INFO.name}
            </span>
          </a>

          {/* Navegación en computadora */}
          <nav className="hidden items-center gap-5 md:flex">
            {SECTIONS.map((sec) => {
              const isActive = activeId === sec.id;
              return (
                <a
                  key={sec.id}
                  href={`#${sec.id}`}
                  className={`text-sm font-medium transition-colors ${
                    isActive ? 'font-bold nt-accent' : 'nt-nav-link'
                  }`}
                >
                  {sec.label}
                </a>
              );
            })}
          </nav>

          <a
            href={quickChatUrl}
            className="nt-btn-whatsapp px-3 py-1.5 text-xs sm:px-4 sm:py-2.5 sm:text-sm"
          >
            <WhatsAppIcon className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            <span>WhatsApp</span>
          </a>
        </div>

        {/* Barra rápida de secciones siempre visible en celular */}
        <nav
          aria-label="Secciones de la página"
          className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-2 md:hidden"
        >
          {SECTIONS.map((sec) => {
            const isActive = activeId === sec.id;
            return (
              <a
                key={sec.id}
                href={`#${sec.id}`}
                onClick={() => setActiveId(sec.id)}
                className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                  isActive ? 'nt-btn-primary' : 'nt-btn-secondary'
                }`}
              >
                {sec.mobileLabel}
              </a>
            );
          })}
        </nav>
      </div>
    </header>
  );
}