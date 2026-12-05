'use client';

import { useActionState } from 'react';
import Link from 'next/link';
import { Lock, ArrowLeft, AlertCircle, Loader2 } from 'lucide-react';
import { loginAdmin } from '@/actions/auth';
import { NOVATEC_INFO } from '@/lib/utils';

export function AdminLoginForm() {
  const [state, formAction, isPending] = useActionState(loginAdmin, null);

  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="nt-card w-full max-w-md p-8 shadow-2xl">
        <div className="nt-icon-box mx-auto h-12 w-12">
          <Lock className="h-6 w-6" />
        </div>

        <h1 className="mt-4 text-center text-2xl font-extrabold nt-title">
          Panel {NOVATEC_INFO.name}
        </h1>
        <p className="mt-1 text-center text-sm nt-muted">
          Ingresa tu contraseña de administrador para gestionar órdenes y fotos.
        </p>

       <form
        action={formAction}
        onSubmit={() => sessionStorage.setItem('nt_admin_tab', '1')}
        className="mt-6 space-y-4"
        >
          <div>
            <label htmlFor="password" className="mb-1.5 block text-sm font-medium nt-title">
              Contraseña
            </label>
            <input
              id="password"
              name="password"
              type="password"
              required
              autoFocus
              placeholder="••••••••"
              className="nt-input px-4 py-3"
            />
          </div>

          {state?.error && (
            <div className="nt-alert-error flex items-center gap-2 px-3.5 py-2.5 text-sm">
              <AlertCircle className="h-4 w-4 shrink-0" style={{ color: 'var(--nt-danger)' }} />
              <span>{state.error}</span>
            </div>
          )}

          <button type="submit" disabled={isPending} className="nt-btn-primary w-full px-5 py-3">
            {isPending ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" />
                Verificando...
              </>
            ) : (
              'Entrar al taller'
            )}
          </button>
        </form>

        <div className="mt-6 text-center">
          <Link href="/" className="nt-nav-link inline-flex items-center gap-1.5 text-xs font-medium">
            <ArrowLeft className="h-3.5 w-3.5" />
            Volver a la página pública
          </Link>
        </div>
      </div>
    </div>
  );
}