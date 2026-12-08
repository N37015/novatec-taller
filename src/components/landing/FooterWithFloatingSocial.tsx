'use client';

import { useEffect, useRef, useState } from 'react';
import { WhatsAppIcon } from '@/components/icons/WhatsAppIcon';
import { FacebookIcon, YouTubeIcon, MapsIcon } from '@/components/icons/SocialIcons';
import { buildWhatsAppUrl, NOVATEC_INFO } from '@/lib/utils';

export function FooterWithFloatingSocial() {
  const footerRef = useRef<HTMLElement | null>(null);
  const [isFooterVisible, setIsFooterVisible] = useState(false);

  const whatsappUrl = buildWhatsAppUrl(
    'Hola Nova Tec, me gustaría pedir información sobre una reparación.'
  );

  const socialLinks = [
    {
      name: 'WhatsApp',
      href: whatsappUrl,
      icon: WhatsAppIcon,
      color: 'var(--nt-whatsapp)',
      external: false,
    },
    {
      name: 'Maps',
      href: NOVATEC_INFO.socials.googleMaps,
      icon: MapsIcon,
      color: '#ea4335',
      external: true,
    },
    {
      name: 'Facebook',
      href: NOVATEC_INFO.socials.facebook,
      icon: FacebookIcon,
      color: '#1877f2',
      external: true,
    },
    {
      name: 'YouTube',
      href: NOVATEC_INFO.socials.youtube,
      icon: YouTubeIcon,
      color: '#ff0000',
      external: true,
    },
  ];

  useEffect(() => {
    const target = footerRef.current;
    if (!target) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsFooterVisible(entry.isIntersecting);
      },
      { threshold: 0.1 }
    );

    observer.observe(target);
    return () => observer.disconnect();
  }, []);

  return (
    <>
      {/* Cápsula flotante abajo: se oculta sola al llegar al footer */}
      <div
        className={`fixed bottom-3 left-1/2 z-40 -translate-x-1/2 transition-all duration-300 ${
          isFooterVisible
            ? 'pointer-events-none translate-y-6 opacity-0'
            : 'translate-y-0 opacity-100'
        }`}
      >
        <div
          className="flex items-center gap-1.5 rounded-full border px-3 py-1.5 shadow-lg backdrop-blur-md"
          style={{
            backgroundColor: 'var(--nt-bg-surface)',
            borderColor: 'var(--nt-border)',
          }}
        >
          {socialLinks.map((item) => {
            const Icon = item.icon;
            return (
              <a
                key={item.name}
                href={item.href}
                target={item.external ? '_blank' : undefined}
                rel={item.external ? 'noopener noreferrer' : undefined}
                aria-label={item.name}
                title={item.name}
                className="flex h-9 w-9 items-center justify-center rounded-full transition-transform hover:scale-110 active:scale-95"
                style={{ color: item.color }}
              >
                <Icon className="h-5 w-5" />
              </a>
            );
          })}
        </div>
      </div>

      {/* Footer oficial al final de la página */}
      <footer
        ref={footerRef}
        className="border-t py-6 text-center text-xs nt-muted sm:py-8 sm:text-sm"
        style={{
          backgroundColor: 'var(--nt-bg-surface)',
          borderColor: 'var(--nt-border)',
        }}
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <p className="text-[11px] font-semibold uppercase tracking-wider nt-muted">
            Síguenos y contáctanos
          </p>

          <div className="mt-3 flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
            {socialLinks.map((item) => {
              const Icon = item.icon;
              return (
                <a
                  key={item.name}
                  href={item.href}
                  target={item.external ? '_blank' : undefined}
                  rel={item.external ? 'noopener noreferrer' : undefined}
                  className="nt-btn-secondary inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold sm:px-4 sm:text-sm"
                >
                  <Icon className="h-4 w-4 shrink-0" style={{ color: item.color }} />
                  <span>{item.name}</span>
                </a>
              );
            })}
          </div>

          <div className="mt-5 border-t pt-4" style={{ borderColor: 'var(--nt-border)' }}>
            <p className="font-semibold nt-title">{NOVATEC_INFO.name}</p>
            <p className="mt-0.5">{NOVATEC_INFO.address}</p>
          </div>
        </div>
      </footer>
    </>
  );
}