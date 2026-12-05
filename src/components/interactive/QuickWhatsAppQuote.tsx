'use client';

import { useState, useTransition } from 'react';
import { MessageCircle, Send, CheckCircle2, Copy, Check, Loader2 } from 'lucide-react';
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
        `• *Servicio:* ${selectedLabel}\n` +
        `• *Equipo:* ${model.trim()}\n` +
        `• *Falla o trabajo:* ${issue.trim()}`;

      const whatsappUrl = buildWhatsAppUrl(message);
      setGeneratedData({ folio: res.folio, whatsappUrl });

      // Intenta abrir WhatsApp automáticamente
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
    setModel('');
    setIssue('');
    setErrorMsg(null);
  }

  return (
    <div className="nt-card p-6 shadow-xl sm:p-8">
      <div className="mb-5">
        <span className="nt-badge-whatsapp uppercase tracking-wider">
          Atención directa · Revisión sin costo
        </span>
        <h3 className="mt-2 text-2xl font-bold nt-title">Pide tu cotización por WhatsApp</h3>
        <p className="mt-1 text-sm nt-muted">
          Genera tu folio de consulta y envíanos los datos de tu equipo para cotizarte al momento.
        </p>
      </div>

      {generatedData ? (
        <div className="nt-subcard space-y-4 p-5">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="h-6 w-6 shrink-0" style={{ color: 'var(--nt-whatsapp)' }} />
            <div>
              <p className="font-bold nt-title">¡Folio generado correctamente!</p>
              <p className="text-xs nt-muted">Guarda este número para dar seguimiento a tu equipo.</p>
            </div>
          </div>

          <div className="nt-card flex items-center justify-between px-4 py-3">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-wider nt-muted">
                Tu folio de cotización
              </span>
              <p className="font-mono text-2xl font-extrabold nt-accent">{generatedData.folio}</p>
            </div>

            <button
              type="button"
              onClick={handleCopyFolio}
              className="nt-btn-secondary px-3 py-2 text-xs"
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
            className="nt-btn-whatsapp w-full px-5 py-3.5 text-sm"
            >
            <MessageCircle className="h-5 w-5" />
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
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="customer-name" className="mb-1.5 block text-sm font-medium nt-title">
              Tu nombre
            </label>
            <input
              id="customer-name"
              type="text"
              required
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="Ej. Luis Martínez"
              className="nt-input px-4 py-3 text-sm"
            />
          </div>

          <div>
            <label htmlFor="device-type" className="mb-1.5 block text-sm font-medium nt-title">
              Tipo de equipo o servicio
            </label>
            <select
              id="device-type"
              value={deviceCategory}
              onChange={(e) => setDeviceCategory(e.target.value as ServiceCategory)}
              className="nt-input px-4 py-3 text-sm"
            >
              {SERVICE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="device-model" className="mb-1.5 block text-sm font-medium nt-title">
              Marca y modelo
            </label>
            <input
              id="device-model"
              type="text"
              required
              value={model}
              onChange={(e) => setModel(e.target.value)}
              placeholder="Ej. Control PS5 DualSense, Laptop HP 15, Samsung A54..."
              className="nt-input px-4 py-3 text-sm"
            />
          </div>

          <div>
            <label htmlFor="device-issue" className="mb-1.5 block text-sm font-medium nt-title">
              ¿Qué problema tiene o qué mantenimiento necesitas?
            </label>
            <textarea
              id="device-issue"
              rows={3}
              required
              value={issue}
              onChange={(e) => setIssue(e.target.value)}
              placeholder="Ej. La palanca izquierda se mueve sola (drift), no carga, se calienta mucho..."
              className="nt-input px-4 py-3 text-sm"
            />
          </div>

          {errorMsg && <div className="nt-alert-error px-4 py-3 text-xs">{errorMsg}</div>}

          <button
            type="submit"
            disabled={isPending}
            className="nt-btn-whatsapp w-full px-6 py-3.5 text-base"
          >
            {isPending ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" />
                Generando folio...
              </>
            ) : (
              <>
                <MessageCircle className="h-5 w-5" />
                Generar folio y enviar por WhatsApp
                <Send className="h-4 w-4" />
              </>
            )}
          </button>
        </form>
      )}
    </div>
  );
}