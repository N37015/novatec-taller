'use client';

import { useState, useTransition, useEffect } from 'react';
import {
  Search,
  X,
  Save,
  Trash2,
  CheckCircle2,
  Clock,
  Archive,
  UserCheck,
  HelpCircle,
} from 'lucide-react';
import { updateRepairOrder, deleteRepairOrder } from '@/actions/orders';
import { formatMXN, buildCustomerWhatsAppUrl } from '@/lib/utils';
import { WhatsAppIcon } from '@/components/icons/WhatsAppIcon';
import type { OrderStatus, RepairOrder } from '@/types/workshop';

export function OrdersManager({ initialOrders }: { initialOrders: RepairOrder[] }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'todos' | OrderStatus>('todos');
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  function showMessage(type: 'ok' | 'err', text: string) {
    setFeedback({ type, text });
    setTimeout(() => setFeedback(null), 4000);
  }

  const pendingConfirmCount = initialOrders.filter((o) => o.status === 'por_confirmar').length;
  const receivedCount = initialOrders.filter((o) => o.status === 'recibido').length;
  const readyCount = initialOrders.filter((o) => o.status === 'listo').length;
  const deliveredCount = initialOrders.filter((o) => o.status === 'entregado').length;

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredOrders = initialOrders.filter((order) => {
    const matchesStatus = statusFilter === 'todos' || order.status === statusFilter;
    if (!normalizedQuery) return matchesStatus;

    const matchesSearch =
      order.folio.toLowerCase().includes(normalizedQuery) ||
      order.customer_name.toLowerCase().includes(normalizedQuery) ||
      order.device_model.toLowerCase().includes(normalizedQuery) ||
      (order.customer_phone && order.customer_phone.toLowerCase().includes(normalizedQuery));

    return matchesStatus && matchesSearch;
  });

  return (
    <div className="space-y-6">
      {feedback && (
        <div
          className={`px-4 py-3 text-sm font-medium ${
            feedback.type === 'ok' ? 'nt-alert-success' : 'nt-alert-error'
          }`}
        >
          {feedback.text}
        </div>
      )}

      {/* Buscador por folio, cliente, teléfono o equipo */}
      <div className="nt-card p-4 sm:p-5">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 nt-muted" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar por folio (ej. NT-101), cliente, teléfono o modelo..."
            aria-label="Buscar por folio"
            className="nt-input py-3 pl-11 pr-10 text-sm"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Limpiar búsqueda"
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 nt-muted hover:opacity-80"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Filtros por estado */}
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setStatusFilter('todos')}
            className={`px-3.5 py-1.5 text-xs ${
              statusFilter === 'todos' ? 'nt-btn-primary' : 'nt-btn-secondary'
            }`}
          >
            Todos ({initialOrders.length})
          </button>
          <button
            type="button"
            onClick={() => setStatusFilter('por_confirmar')}
            className={`px-3.5 py-1.5 text-xs ${
              statusFilter === 'por_confirmar' ? 'nt-btn-primary' : 'nt-btn-secondary'
            }`}
          >
            Por confirmar ({pendingConfirmCount})
          </button>
          <button
            type="button"
            onClick={() => setStatusFilter('recibido')}
            className={`px-3.5 py-1.5 text-xs ${
              statusFilter === 'recibido' ? 'nt-btn-primary' : 'nt-btn-secondary'
            }`}
          >
            En taller ({receivedCount})
          </button>
          <button
            type="button"
            onClick={() => setStatusFilter('listo')}
            className={`px-3.5 py-1.5 text-xs ${
              statusFilter === 'listo' ? 'nt-btn-primary' : 'nt-btn-secondary'
            }`}
          >
            Listos ({readyCount})
          </button>
          <button
            type="button"
            onClick={() => setStatusFilter('entregado')}
            className={`px-3.5 py-1.5 text-xs ${
              statusFilter === 'entregado' ? 'nt-btn-primary' : 'nt-btn-secondary'
            }`}
          >
            Entregados ({deliveredCount})
          </button>
        </div>
      </div>

      {/* Resultados */}
      {filteredOrders.length === 0 ? (
        <div className="nt-card border-dashed p-10 text-center text-sm nt-muted">
          No se encontraron folios que coincidan con tu búsqueda.
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filteredOrders.map((order) => (
            <OrderEditCard key={order.id} order={order} onFeedback={showMessage} />
          ))}
        </div>
      )}
    </div>
  );
}

function OrderEditCard({
  order,
  onFeedback,
}: {
  order: RepairOrder;
  onFeedback: (type: 'ok' | 'err', text: string) => void;
}) {
  const [status, setStatus] = useState<OrderStatus>(order.status);
  const [customerPhone, setCustomerPhone] = useState<string>(order.customer_phone ?? '');
  const [totalAmount, setTotalAmount] = useState<number>(order.total_amount);
  const [technicalNote, setTechnicalNote] = useState<string>(order.technical_note);
  const [siteUrl, setSiteUrl] = useState('');
  const [isSaving, startSaving] = useTransition();

  useEffect(() => {
    setSiteUrl(window.location.origin);
  }, []);

  function handleConfirmReception() {
    startSaving(async () => {
      const finalNote =
        technicalNote.trim() || 'Equipo recibido en taller para revisión sin costo.';

      const res = await updateRepairOrder(order.id, {
        status: 'recibido',
        total_amount: Number(totalAmount) || 0,
        technical_note: finalNote,
        customer_phone: customerPhone,
      });

      if (res.success) {
        setStatus('recibido');
        setTechnicalNote(finalNote);
        onFeedback('ok', `Folio ${order.folio} confirmado e ingresado al taller.`);
      } else {
        onFeedback('err', res.error ?? 'Error al confirmar.');
      }
    });
  }

  function handleSave() {
    startSaving(async () => {
      const res = await updateRepairOrder(order.id, {
        status,
        total_amount: Number(totalAmount) || 0,
        technical_note: technicalNote,
        customer_phone: customerPhone,
      });

      if (res.success) {
        onFeedback('ok', `Folio ${order.folio} actualizado.`);
      } else {
        onFeedback('err', res.error ?? 'Error al guardar.');
      }
    });
  }

  function handleDelete() {
    if (!confirm(`¿Eliminar permanentemente el folio ${order.folio}?`)) return;
    startSaving(async () => {
      const res = await deleteRepairOrder(order.id);
      if (res.success) onFeedback('ok', `Folio ${order.folio} eliminado.`);
    });
  }

  const notifyCustomerUrl = customerPhone.trim()
    ? buildCustomerWhatsAppUrl(
        customerPhone,
        status === 'listo'
          ? `Hola *${order.customer_name}*, tu equipo (*${order.device_model}*, folio *${order.folio}*) ya está *LISTO PARA ENTREGA* en Nova Tec.\n• *Total a pagar:* ${formatMXN(totalAmount)}\n• *Detalle:* ${technicalNote}`
          : `Hola *${order.customer_name}*, te compartimos el seguimiento de tu equipo (*${order.device_model}*) con folio *${order.folio}* en Nova Tec.\nConsulta el estado aquí: ${siteUrl}/#rastrear`
      )
    : null;

  if (status === 'por_confirmar') {
    return (
      <div
        className="nt-card flex flex-col justify-between p-5"
        style={{ borderColor: 'var(--nt-warning)' }}
      >
        <div>
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-base font-bold nt-accent">{order.folio}</span>
            <span className="nt-status-received text-xs">
              <HelpCircle className="h-3.5 w-3.5" />
              Cotización web por confirmar
            </span>
          </div>
          <p className="mt-2 font-bold nt-title">{order.customer_name}</p>
          <p className="text-xs font-medium nt-muted">{order.device_model}</p>

          <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs nt-muted">
                WhatsApp del cliente
              </label>
              <input
                type="tel"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="Ej. 961 123 4567"
                className="nt-input px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs nt-muted">
                Precio acordado (MXN)
              </label>
              <input
                type="number"
                min={0}
                value={totalAmount}
                onChange={(e) => setTotalAmount(Number(e.target.value))}
                placeholder="0 si va a revisión"
                className="nt-input px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="mt-2.5">
            <label className="mb-1 block text-xs nt-muted">
              Trabajo o diagnóstico acordado
            </label>
            <input
              type="text"
              value={technicalNote}
              onChange={(e) => setTechnicalNote(e.target.value)}
              className="nt-input px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div
          className="mt-4 flex flex-wrap items-center justify-end gap-2 border-t pt-3"
          style={{ borderColor: 'var(--nt-border)' }}
        >
          <button
            type="button"
            onClick={handleDelete}
            disabled={isSaving}
            className="nt-btn-danger px-3 py-2 text-xs"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Rechazar / Eliminar
          </button>

          <button
            type="button"
            onClick={handleConfirmReception}
            disabled={isSaving}
            className="nt-btn-whatsapp px-4 py-2 text-xs"
          >
            <UserCheck className="h-4 w-4" />
            Aceptar y pasar a taller
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="nt-card p-5">
      <div
        className="flex flex-wrap items-center justify-between gap-2 border-b pb-3"
        style={{ borderColor: 'var(--nt-border)' }}
      >
        <div>
          <span className="font-mono text-base font-bold nt-accent">{order.folio}</span>
          <span className="mx-2 nt-muted">·</span>
          <span className="font-semibold nt-title">{order.customer_name}</span>
          <p className="text-xs nt-muted">
            {order.device_model}
            {customerPhone.trim() ? ` · Tel: ${customerPhone.trim()}` : ''}
          </p>
        </div>

        <span className="text-sm font-bold nt-title">{formatMXN(totalAmount)}</span>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        <div>
          <label className="mb-1 block text-xs nt-muted">Estado visible</label>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as OrderStatus)}
            className="nt-input px-3 py-2 text-sm"
          >
            <option value="recibido">Recibido en taller</option>
            <option value="listo">Listo para entrega</option>
            <option value="entregado">Entregado (archivar)</option>
          </select>
        </div>

        <div>
          <label className="mb-1 block text-xs nt-muted">WhatsApp</label>
          <input
            type="tel"
            value={customerPhone}
            onChange={(e) => setCustomerPhone(e.target.value)}
            placeholder="961 123 4567"
            className="nt-input px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs nt-muted">Total a pagar (MXN)</label>
          <input
            type="number"
            min={0}
            value={totalAmount}
            onChange={(e) => setTotalAmount(Number(e.target.value))}
            className="nt-input px-3 py-2 text-sm"
          />
        </div>
      </div>

      <div className="mt-3">
        <label className="mb-1 block text-xs nt-muted">Observación del taller</label>
        <input
          type="text"
          value={technicalNote}
          onChange={(e) => setTechnicalNote(e.target.value)}
          className="nt-input px-3 py-2 text-sm"
        />
      </div>

      <div className="mt-4 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-xs nt-muted">
          {status === 'listo' && (
            <CheckCircle2 className="h-4 w-4" style={{ color: 'var(--nt-whatsapp)' }} />
          )}
          {status === 'recibido' && (
            <Clock className="h-4 w-4" style={{ color: 'var(--nt-warning)' }} />
          )}
          {status === 'entregado' && <Archive className="h-4 w-4" />}
          <span>
            {status === 'listo'
              ? 'Listo para recolección'
              : status === 'recibido'
              ? 'En revisión / reparación'
              : 'Archivado'}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleDelete}
            disabled={isSaving}
            className="nt-btn-danger p-2"
            title="Eliminar folio"
          >
            <Trash2 className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={handleSave}
            disabled={isSaving}
            className="nt-btn-primary px-4 py-2 text-xs"
          >
            <Save className="h-3.5 w-3.5" />
            Guardar cambios
          </button>

          {notifyCustomerUrl && (
            <a
              href={notifyCustomerUrl}
              className="nt-btn-whatsapp p-2"
              title={`Escribir a ${customerPhone}`}
            >
              <WhatsAppIcon className="h-4 w-4" />
            </a>
          )}
        </div>
      </div>
    </div>
  );
}