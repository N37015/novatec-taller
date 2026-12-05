'use client';

import { useState, useTransition } from 'react';
import Link from 'next/link';
import { Plus, Loader2, CheckCircle2, ArrowRight, RotateCcw } from 'lucide-react';
import { WhatsAppIcon } from '@/components/icons/WhatsAppIcon';
import { createRepairOrder, type CreatedOrderSummary } from '@/actions/orders';
import { buildCustomerWhatsAppUrl, buildOrderReceiptMessage } from '@/lib/utils';

export function RegisterOrderForm() {
  const [createdReceipt, setCreatedReceipt] = useState<{
    order: CreatedOrderSummary;
    whatsappUrl: string;
  } | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrorMsg(null);
    const form = e.currentTarget;
    const formData = new FormData(form);

    startTransition(async () => {
      const res = await createRepairOrder(formData);
      if (!res.success || !res.order) {
        setErrorMsg(res.error ?? 'No se pudo registrar el equipo.');
        return;
      }

      const siteUrl = window.location.origin;
      const message = buildOrderReceiptMessage({
        folio: res.order.folio,
        customerName: res.order.customer_name,
        deviceModel: res.order.device_model,
        technicalNote: res.order.technical_note,
        totalAmount: res.order.total_amount,
        siteUrl,
      });

      const whatsappUrl = buildCustomerWhatsAppUrl(res.order.customer_phone, message);

      form.reset();
      setCreatedReceipt({ order: res.order, whatsappUrl });

      // Abre WhatsApp automáticamente con el comprobante y el link de la página
      window.location.href = whatsappUrl;
    });
  }

  return (
    <div className="mx-auto max-w-2xl">
      <div className="nt-card p-6 sm:p-8">
        <div>
          <h2 className="flex items-center gap-2 text-xl font-extrabold nt-title">
            <Plus className="h-5 w-5 nt-accent" />
            Registrar nuevo equipo en taller
          </h2>
          <p className="mt-1 text-sm nt-muted">
            Al guardar, se genera el folio y se abre WhatsApp listo para enviarle su comprobante y enlace de rastreo.
          </p>
        </div>

        {createdReceipt ? (
          <div className="nt-subcard mt-6 space-y-4 p-5">
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="h-6 w-6 shrink-0" style={{ color: 'var(--nt-whatsapp)' }} />
              <div>
                <p className="font-bold nt-title">
                  ¡Equipo registrado con folio {createdReceipt.order.folio}!
                </p>
                <p className="text-xs nt-muted">
                  Cliente: {createdReceipt.order.customer_name} · Tel:{' '}
                  {createdReceipt.order.customer_phone}
                </p>
              </div>
            </div>

            <a
              href={createdReceipt.whatsappUrl}
              className="nt-btn-whatsapp w-full px-5 py-3.5 text-sm"
            >
              <WhatsAppIcon className="h-5 w-5" />
              Enviar folio y link por WhatsApp
            </a>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <button
                type="button"
                onClick={() => setCreatedReceipt(null)}
                className="nt-btn-secondary px-4 py-2 text-xs"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Registrar otro equipo
              </button>

              <Link href="/admin" className="inline-flex items-center gap-1 text-xs font-bold nt-accent underline">
                Ir a editar folios
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        ) : (
          <>
            {errorMsg && (
              <div className="nt-alert-error mt-5 px-4 py-3 text-sm font-medium">
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold nt-muted">
                    Folio (opcional)
                  </label>
                  <input
                    name="folio"
                    type="text"
                    placeholder="Automático (ej. NT-105)"
                    className="nt-input px-3.5 py-2.5 font-mono text-sm uppercase"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold nt-muted">Categoría *</label>
                  <select name="device_category" className="nt-input px-3.5 py-2.5 text-sm">
                    <option value="celular">Celular</option>
                    <option value="computadora">Computadora / Laptop</option>
                    <option value="control">Control de consola</option>
                    <option value="soldadura">Soldadura con cautín</option>
                    <option value="mantenimiento">Mantenimiento</option>
                  </select>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold nt-muted">
                    Nombre del cliente *
                  </label>
                  <input
                    name="customer_name"
                    type="text"
                    required
                    placeholder="Ej. Juan Pérez"
                    className="nt-input px-3.5 py-2.5 text-sm"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold nt-muted">
                    WhatsApp del cliente *
                  </label>
                  <input
                    name="customer_phone"
                    type="tel"
                    required
                    placeholder="Ej. 961 123 4567"
                    className="nt-input px-3.5 py-2.5 text-sm"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold nt-muted">
                    Modelo del equipo *
                  </label>
                  <input
                    name="device_model"
                    type="text"
                    required
                    placeholder="Ej. Control PS5 / Laptop HP 15"
                    className="nt-input px-3.5 py-2.5 text-sm"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold nt-muted">
                    Total estimado o a pagar (MXN)
                  </label>
                  <input
                    name="total_amount"
                    type="number"
                    min={0}
                    defaultValue={0}
                    className="nt-input px-3.5 py-2.5 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold nt-muted">
                  Observación visible al cliente
                </label>
                <textarea
                  name="technical_note"
                  rows={3}
                  placeholder="Equipo recibido en taller para revisión sin costo."
                  className="nt-input px-3.5 py-2.5 text-sm"
                />
              </div>

              <button
                type="submit"
                disabled={isPending}
                className="nt-btn-primary w-full px-5 py-3 text-sm"
              >
                {isPending ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Guardando y preparando WhatsApp...
                  </>
                ) : (
                  <>
                    <WhatsAppIcon className="h-4 w-4" />
                    Guardar folio y enviar por WhatsApp
                  </>
                )}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}