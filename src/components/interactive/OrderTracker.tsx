'use client';

import { useState, useTransition } from 'react';
import {
  Search,
  CheckCircle2,
  Clock,
  AlertCircle,
  Loader2,
  User,
  Smartphone,
} from 'lucide-react';
import { WhatsAppIcon } from '@/components/icons/WhatsAppIcon';
import { getOrderByFolio } from '@/actions/orders';
import { buildWhatsAppUrl, formatMXN } from '@/lib/utils';

type PublicOrder = NonNullable<Awaited<ReturnType<typeof getOrderByFolio>>['order']>;

export function OrderTracker() {
  const [folioInput, setFolioInput] = useState('');
  const [order, setOrder] = useState<PublicOrder | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleSearch(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const cleaned = folioInput.trim().toUpperCase();
    if (!cleaned) return;

    setErrorMsg(null);
    setOrder(null);

    startTransition(async () => {
      const res = await getOrderByFolio(cleaned);
      if (res.success && res.order) {
        setOrder(res.order);
      } else {
        setErrorMsg(res.error ?? 'No encontramos ningún equipo activo con ese folio.');
      }
    });
  }

  const confirmPickupUrl = order
    ? buildWhatsAppUrl(
        `Hola Nova Tec, soy *${order.customer_name}*. Confirmo que pasaré a recoger mi equipo:\n` +
          `• *Folio:* ${order.folio}\n` +
          `• *Equipo:* ${order.device_model}\n` +
          `• *Total a pagar:* ${formatMXN(order.total_amount)}`
      )
    : '';

  const inquiryUrl = order
    ? buildWhatsAppUrl(
        `Hola Nova Tec, soy *${order.customer_name}* y consulto sobre mi equipo con folio *${order.folio}* (${order.device_model}).`
      )
    : '';

  return (
    <div className="nt-card p-4 shadow-lg sm:p-6">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-extrabold nt-title sm:text-xl">
            Rastrea tu equipo
          </h2>
          <p className="text-[11px] nt-muted sm:text-xs">
            Ingresa tu folio (ej. <span className="font-mono font-semibold">NT-103</span>) para ver su estado.
          </p>
        </div>
      </div>

      <form onSubmit={handleSearch} className="mt-3 flex gap-2">
        <input
          type="text"
          value={folioInput}
          onChange={(e) => setFolioInput(e.target.value)}
          placeholder="Ej. NT-103"
          aria-label="Folio de reparación"
          className="nt-input px-3 py-2 font-mono text-sm uppercase sm:px-3.5 sm:py-2.5"
        />
        <button
          type="submit"
          disabled={isPending}
          className="nt-btn-primary shrink-0 px-3.5 py-2 text-xs sm:px-4 sm:py-2.5 sm:text-sm"
        >
          {isPending ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <>
              <Search className="h-4 w-4" />
              <span>Buscar</span>
            </>
          )}
        </button>
      </form>

      {errorMsg && (
        <div className="nt-alert-error mt-3 flex items-center gap-2 px-3 py-2 text-xs">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {order && (
        <div className="nt-subcard mt-3.5 space-y-2.5 p-3.5 sm:mt-4 sm:space-y-3 sm:p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-base font-extrabold nt-accent sm:text-lg">
              {order.folio}
            </span>

            {order.status === 'listo' ? (
              <span className="nt-status-ready text-[11px] sm:text-xs">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Listo para entrega
              </span>
            ) : (
            <span className="nt-status-received text-[11px] sm:text-xs">
              <Clock className="h-3.5 w-3.5" />
              En revisión / taller
            </span>
    
            )}
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="flex items-center gap-1.5 truncate nt-title">
              <User className="h-3.5 w-3.5 shrink-0 nt-muted" />
              <span className="truncate font-medium">{order.customer_name}</span>
            </div>
            <div className="flex items-center gap-1.5 truncate nt-title">
              <Smartphone className="h-3.5 w-3.5 shrink-0 nt-muted" />
              <span className="truncate">{order.device_model}</span>
            </div>
          </div>

          <div className="nt-card px-3 py-2 text-xs">
            <p className="nt-title">{order.technical_note}</p>
            <p className="mt-1 font-bold nt-accent">
              Total:{' '}
              {order.total_amount > 0
                ? formatMXN(order.total_amount)
                : 'Por confirmar en revisión'}
            </p>
          </div>

          {order.status === 'listo' ? (
            <div className="flex flex-wrap gap-2">
              <a
                href={confirmPickupUrl}
                className="nt-btn-whatsapp flex-1 px-3 py-2 text-xs sm:px-4 sm:py-2.5 sm:text-sm"
              >
                <WhatsAppIcon className="h-4 w-4" />
                <span>Confirmar recolección</span>
              </a>
              <a
                href={inquiryUrl}
                className="nt-btn-secondary px-3 py-2 text-xs sm:py-2.5"
              >
                Consultar
              </a>
            </div>
          ) : (
            <a
              href={inquiryUrl}
              className="nt-btn-secondary w-full px-3 py-2 text-xs sm:py-2.5"
            >
              <WhatsAppIcon
                className="h-4 w-4"
                style={{ color: 'var(--nt-whatsapp)' }}
              />
              <span>Preguntar por este folio en WhatsApp</span>
            </a>
          )}
        </div>
      )}
    </div>
  );
}