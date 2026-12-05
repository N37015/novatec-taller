'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Wrench,
  PlusCircle,
  Camera,
  ExternalLink,
  LogOut,
  Loader2,
} from 'lucide-react';
import { logoutAdmin, clearAdminCookie } from '@/actions/auth';
import { NOVATEC_INFO } from '@/lib/utils';

const NAV_ITEMS = [
  { href: '/admin', label: 'Editar Folios', icon: Wrench },
  { href: '/admin/registrar', label: 'Registrar Equipo', icon: PlusCircle },
  { href: '/admin/galeria', label: 'Galería Antes/Después', icon: Camera },
];

export function AdminNav({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [tabVerified, setTabVerified] = useState(false);

  useEffect(() => {
    if (sessionStorage.getItem('nt_admin_tab') !== '1') {
      logoutAdmin();
      return;
    }

    setTabVerified(true);

    const handleTabClose = () => {
      sessionStorage.removeItem('nt_admin_tab');
      void clearAdminCookie();
    };

    window.addEventListener('pagehide', handleTabClose);
    return () => window.removeEventListener('pagehide', handleTabClose);
  }, []);

  if (!tabVerified) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="flex items-center gap-2 text-sm nt-muted">
          <Loader2 className="h-5 w-5 animate-spin nt-accent" />
          <span>Verificando sesión...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <header className="nt-section" style={{ backgroundColor: 'var(--nt-bg-surface)' }}>
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <div>
            <h1 className="text-xl font-extrabold nt-title">
              Administración · {NOVATEC_INFO.name}
            </h1>
            <p className="text-xs nt-muted">Panel de control del taller</p>
          </div>

          <div className="flex items-center gap-3">
            <Link href="/" target="_blank" className="nt-btn-secondary px-3.5 py-2 text-xs">
              Ver web
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>

            <form
              action={logoutAdmin}
              onSubmit={() => sessionStorage.removeItem('nt_admin_tab')}
            >
              <button type="submit" className="nt-btn-danger px-3.5 py-2 text-xs">
                <LogOut className="h-3.5 w-3.5" />
                Salir
              </button>
            </form>
          </div>
        </div>

        {/* Navegación entre las 3 páginas */}
        <nav className="mx-auto flex max-w-6xl flex-wrap gap-2 px-4 pb-4 sm:px-6">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`px-4 py-2 text-sm ${
                  isActive ? 'nt-btn-primary' : 'nt-btn-secondary'
                }`}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">{children}</main>
    </div>
  );
}