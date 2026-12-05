'use client';

import { useState, useTransition } from 'react';
import Link from 'next/link';
import { Plus, Loader2, CheckCircle2, ArrowRight } from 'lucide-react';
import { createRepairOrder } from '@/actions/orders';

export function RegisterOrderForm() {
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const formData = new FormData(form);

    startTransition(async () => {
      const res = await createRepairOrder(formData);
      if (res.success) {
        form.reset();
        setFeedback({
          type: 'ok',
          text: 'Equipo registrado correctamente. Ya aparece en la lista de folios.',
        });
      } else {
        setFeedback({
          type: 'err',
          text: res.error ?? 'No se pudo registrar el equipo.',
        });
      }
    });
  }

  return (
    <div className="mx-auto max-w-2xl">
      <div className="nt-card p-6 sm:p-8">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="flex items-center gap-2 text-xl font-extrabold nt-title">
              <Plus className="h-5 w-5 nt-accent" />
              Registrar nuevo equipo en taller
            </h2>
            <p className="mt-1 text-sm nt-muted">
              Si dejas el folio vacío, el sistema asignará el siguiente número consecutivo.
            </p>
          </div>
        </div>

        {feedback && (
          <div
            className={`mt-5 flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-sm font-medium ${
              feedback.type === 'ok' ? 'nt-alert-success' : 'nt-alert-error'
            }`}
          >
            <span className="flex items-center gap-2">
              {feedback.type === 'ok' && <CheckCircle2 className="h-4 w-4 shrink-0" />}
              {feedback.text}
            </span>

            {feedback.type === 'ok' && (
              <Link href="/admin" className="inline-flex items-center gap-1 font-bold underline">
                Ir a editar folios
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            )}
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
                Guardando registro...
              </>
            ) : (
              'Guardar y generar folio'
            )}
          </button>
        </form>
      </div>
    </div>
  );
}