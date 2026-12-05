'use client';

import { useState, useTransition } from 'react';
import { Send, CheckCircle2, Copy, Check, Loader2 } from 'lucide-react';
import { WhatsAppIcon } from '@/components/icons/WhatsAppIcon';
import { createQuoteRequest } from '@/actions/orders';
import { buildWhatsAppUrl } from '@/lib/utils';
import type { ServiceCategory } from '@/types/workshop';

const SERVICE_OPTIONS: Array<{ value: ServiceCategory; label: string }> = [
  { value: 'celular', label: 'Celular' },
  { value: 'computadora', label: 'Computadora / Laptop' },
  { value: 'control', label: 'Control de consola' },
  { value: 'soldadura', label: 'Soldadura con cautín' },
  { value: 'mantenimiento', label: 'Mantenimiento preventivo / correctivo' },
];

export function QuickWhatsAppQuote() {
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [deviceCategory, setDeviceCategory] = useState<ServiceCategory>('celular');
  const [model, setModel] = useState('');
  const [issue, setIssue] = useState('');

  const [generatedData, setGeneratedData] = useState<{
    folio: string;
    whatsappUrl: string;
  } | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrorMsg(null);

    const selectedLabel =
      SERVICE_OPTIONS.find((item) => item.value === deviceCategory)?.label ?? deviceCategory;

    startTransition(async () => {
      const res = await createQuoteRequest({
        customer_name: customerName,
        customer_phone: customerPhone,
        device_category: deviceCategory,
        device_model: model,
        issue,
      });

      if (!res.success || !res.folio) {
        setErrorMsg(res.error ?? 'No se pudo generar tu folio.');
        return;
      }

      const message =
        `Hola *Nova Tec*, solicito una cotización:\n` +
        `• *Folio:* ${res.folio}\n` +
        `• *Cliente:* ${customerName.trim()}\n` +
        `• *WhatsApp:* ${customerPhone.trim()}\n` +
        `• *Servicio:* ${selectedLabel}\n` +
        `• *Equipo:* ${model.trim()}\n` +
        `• *Falla o trabajo:* ${issue.trim()}`;

      const whatsappUrl = buildWhatsAppUrl(message);
      setGeneratedData({ folio: res.folio, whatsappUrl });

      window.location.href = whatsappUrl;
    });
  }

  function handleCopyFolio() {
    if (!generatedData) return;
    navigator.clipboard.writeText(generatedData.folio);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  }

  function handleReset() {
    setGeneratedData(null);
    setCustomerName('');
    setCustomerPhone('');
    setModel('');
    setIssue('');
    setErrorMsg(null);
  }

  return (
    <div className="nt-card p-4 shadow-xl sm:p-8">
      <div className="mb-3.5 sm:mb-5">
        <span className="nt-badge-whatsapp text-[10px] uppercase tracking-wider sm:text-xs">
          Atención directa · Revisión sin costo
        </span>
        <h3 className="mt-1.5 text-lg font-bold nt-title sm:mt-2 sm:text-2xl">
          Pide tu cotización por WhatsApp
        </h3>
        <p className="mt-1 text-xs nt-muted sm:text-sm">
          Genera tu folio de consulta y envíanos los datos de tu equipo para cotizarte al momento.
        </p>
      </div>

      {generatedData ? (
        <div className="nt-subcard space-y-3 p-4 sm:space-y-4 sm:p-5">
          <div className="flex items-center gap-2.5">
            <CheckCircle2
              className="h-5 w-5 shrink-0 sm:h-6 sm:w-6"
              style={{ color: 'var(--nt-whatsapp)' }}
            />
            <div>
              <p className="text-sm font-bold nt-title sm:text-base">
                ¡Folio generado correctamente!
              </p>
              <p className="text-xs nt-muted">
                Guarda este número para dar seguimiento a tu equipo.
              </p>
            </div>
          </div>

          <div className="nt-card flex items-center justify-between px-3.5 py-2.5 sm:px-4 sm:py-3">
            <div>
              <span className="text-[10px] font-semibold uppercase tracking-wider nt-muted sm:text-[11px]">
                Tu folio de cotización
              </span>
              <p className="font-mono text-xl font-extrabold nt-accent sm:text-2xl">
                {generatedData.folio}
              </p>
            </div>

            <button
              type="button"
              onClick={handleCopyFolio}
              className="nt-btn-secondary px-3 py-1.5 text-xs sm:py-2"
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4" style={{ color: 'var(--nt-whatsapp)' }} />
                  Copiado
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" />
                  Copiar
                </>
              )}
            </button>
          </div>

          <a
            href={generatedData.whatsappUrl}
            className="nt-btn-whatsapp w-full px-4 py-3 text-sm sm:px-5 sm:py-3.5"
          >
            <WhatsAppIcon className="h-4 w-4 sm:h-5 sm:w-5" />
            Abrir WhatsApp con mi folio {generatedData.folio}
          </a>

          <button
            type="button"
            onClick={handleReset}
            className="w-full text-center text-xs font-medium nt-muted underline hover:opacity-80"
          >
            Hacer otra cotización
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-2.5 sm:space-y-4">
          <div className="grid grid-cols-2 gap-2 sm:gap-3">
            <div>
              <label
                htmlFor="customer-name"
                className="mb-1 block text-xs font-medium nt-title sm:mb-1.5 sm:text-sm"
              >
                Tu nombre
              </label>
              <input
                id="customer-name"
                type="text"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Ej. Luis Martínez"
                className="nt-input px-3 py-2 text-sm sm:px-4 sm:py-3"
              />
            </div>

            <div>
              <label
                htmlFor="customer-phone"
                className="mb-1 block text-xs font-medium nt-title sm:mb-1.5 sm:text-sm"
              >
                Tu WhatsApp
              </label>
              <input
                id="customer-phone"
                type="tel"
                required
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="Ej. 961 123 4567"
                className="nt-input px-3 py-2 text-sm sm:px-4 sm:py-3"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="device-type"
              className="mb-1 block text-xs font-medium nt-title sm:mb-1.5 sm:text-sm"
            >
              Tipo de equipo o servicio
            </label>
            <select
              id="device-type"
              value={deviceCategory}
              onChange={(e) => setDeviceCategory(e.target.value as ServiceCategory)}
              className="nt-input px-3.5 py-2 text-sm sm:px-4 sm:py-3"
            >
              {SERVICE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="device-model"
              className="mb-1 block text-xs font-medium nt-title sm:mb-1.5 sm:text-sm"
            >
              Marca y modelo
            </label>
            <input
              id="device-model"
              type="text"
              required
              value={model}
              onChange={(e) => setModel(e.target.value)}
              placeholder="Ej. Control PS5 DualSense, Laptop HP 15, Samsung A54..."
              className="nt-input px-3.5 py-2 text-sm sm:px-4 sm:py-3"
            />
          </div>

          <div>
            <label
              htmlFor="device-issue"
              className="mb-1 block text-xs font-medium nt-title sm:mb-1.5 sm:text-sm"
            >
              ¿Qué problema tiene o qué mantenimiento necesitas?
            </label>
            <textarea
              id="device-issue"
              rows={2}
              required
              value={issue}
              onChange={(e) => setIssue(e.target.value)}
              placeholder="Ej. La palanca izquierda se mueve sola (drift), no carga, se calienta mucho..."
              className="nt-input px-3.5 py-2 text-sm sm:px-4 sm:py-3"
            />
          </div>

          {errorMsg && <div className="nt-alert-error px-3.5 py-2.5 text-xs">{errorMsg}</div>}

          <button
            type="submit"
            disabled={isPending}
            className="nt-btn-whatsapp w-full px-4 py-3 text-sm sm:px-6 sm:py-3.5 sm:text-base"
          >
            {isPending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin sm:h-5 sm:w-5" />
                Generando folio...
              </>
            ) : (
              <>
                <WhatsAppIcon className="h-4 w-4 sm:h-5 sm:w-5" />
                Generar folio y enviar por WhatsApp
                <Send className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              </>
            )}
          </button>
        </form>
      )}
    </div>
  );
}