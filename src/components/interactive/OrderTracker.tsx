'use client';

import { useState, useTransition } from 'react';
import {
  Search,
  CheckCircle2,
  Clock,
  MessageCircle,
  AlertCircle,
  Loader2,
  User,
  Smartphone,
} from 'lucide-react';
import { getOrderByFolio, type PublicOrderResult } from '@/actions/orders';
import { buildWhatsAppUrl, formatMXN } from '@/lib/utils';
import { WhatsAppButton } from '@/components/ui/WhatsAppButton';

export function OrderTracker() {
  const [folioInput, setFolioInput] = useState('');
  const [result, setResult] = useState<PublicOrderResult | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleSearch(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    startTransition(async () => {
      const response = await getOrderByFolio(folioInput);
      setResult(response);
    });
  }

  const order = result?.order;

  const confirmPickupUrl = order
    ? buildWhatsAppUrl(
        `Hola Nova Tec, soy *${order.customer_name}*. Confirmo que pasaré a recoger mi equipo:\n` +
          `• *Folio:* ${order.folio}\n` +
          `• *Equipo:* ${order.device_model}\n` +
          `• *Total a pagar:* ${formatMXN(order.total_amount)}`
      )
    : '#';

  const inquiryUrl = order
    ? buildWhatsAppUrl(
        `Hola Nova Tec, soy *${order.customer_name}* y tengo una consulta sobre mi folio *${order.folio}* (${order.device_model}).`
      )
    : '#';

  return (
    <div className="nt-card p-6 shadow-xl sm:p-8">
      <div className="mb-5">
        <span className="nt-badge uppercase tracking-wider">Seguimiento en tiempo real</span>
        <h3 className="mt-2 text-2xl font-bold nt-title">Consulta el estado de tu equipo</h3>
        <p className="mt-1 text-sm nt-muted">
          Ingresa el folio de tu nota de recepción (ejemplo:{' '}
          <span className="font-mono nt-title">NT-101</span>).
        </p>
      </div>

      <form onSubmit={handleSearch} className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 nt-muted" />
          <input
            type="text"
            value={folioInput}
            onChange={(e) => setFolioInput(e.target.value.toUpperCase())}
            placeholder="Ej. NT-101"
            aria-label="Número de folio"
            className="nt-input py-3 pl-11 pr-4 font-mono text-base uppercase placeholder:font-sans placeholder:normal-case"
          />
        </div>

        <button
          type="submit"
          disabled={isPending || !folioInput.trim()}
          className="nt-btn-primary px-6 py-3"
        >
          {isPending ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin" />
              Buscando...
            </>
          ) : (
            'Revisar folio'
          )}
        </button>
      </form>

      {result && !result.success && (
        <div className="nt-alert-error mt-5 flex items-start gap-3 p-4 text-sm">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" style={{ color: 'var(--nt-danger)' }} />
          <p>{result.error}</p>
        </div>
      )}

      {order && (
        <div className="nt-subcard mt-6 p-5">
          <div
            className="flex flex-wrap items-center justify-between gap-3 border-b pb-4"
            style={{ borderColor: 'var(--nt-border)' }}
          >
            <div>
              <span className="text-xs uppercase tracking-wider nt-muted">Folio</span>
              <p className="font-mono text-xl font-bold nt-title">{order.folio}</p>
            </div>

            {order.status === 'listo' ? (
              <span className="nt-status-ready">
                <CheckCircle2 className="h-4 w-4" />
                Listo para entrega
              </span>
            ) : (
              <span className="nt-status-received">
                <Clock className="h-4 w-4" />
                Recibido en taller
              </span>
            )}
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div className="flex items-start gap-3">
              <User className="mt-0.5 h-5 w-5 shrink-0 nt-accent" />
              <div>
                <p className="text-xs nt-muted">Cliente</p>
                <p className="font-medium nt-title">{order.customer_name}</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Smartphone className="mt-0.5 h-5 w-5 shrink-0 nt-accent" />
              <div>
                <p className="text-xs nt-muted">Equipo</p>
                <p className="font-medium nt-title">{order.device_model}</p>
              </div>
            </div>
          </div>

          <div className="nt-card mt-4 p-3.5">
            <p className="text-xs font-medium uppercase tracking-wider nt-muted">
              Observación del taller
            </p>
            <p className="mt-1 text-sm nt-title">{order.technical_note}</p>
          </div>

          <div
            className="mt-5 flex flex-col justify-between gap-4 border-t pt-4 sm:flex-row sm:items-center"
            style={{ borderColor: 'var(--nt-border)' }}
          >
            <div>
              <p className="text-xs nt-muted">Total a pagar</p>
              <p className="text-2xl font-extrabold nt-title">
                {order.total_amount > 0 ? formatMXN(order.total_amount) : 'Por confirmar'}
              </p>
            </div>

            {order.status === 'listo' ? (
              <a
                href={confirmPickupUrl}
             
                className="nt-btn-whatsapp px-5 py-3 text-sm"
              >
                <MessageCircle className="h-5 w-5" />
                Confirmar recolección
              </a>
            ) : (
              <WhatsAppButton
              message={`Hola Nova Tec, soy *${order.customer_name}*. Confirmo que pasaré a recoger mi equipo:\n• *Folio:* ${order.folio}\n• *Equipo:* ${order.device_model}\n• *Total a pagar:* ${formatMXN(order.total_amount)}`}
              className="px-5 py-3 text-sm"
              iconClassName="h-5 w-5"
            >
              Confirmar recolección
            </WhatsAppButton>
            )}
          </div>
        </div>
      )}
    </div>
  );
}