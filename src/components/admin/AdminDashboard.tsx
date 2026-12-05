'use client';

import { useEffect, useState, useTransition } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  LogOut,
  Plus,
  Save,
  Trash2,
  CheckCircle2,
  Clock,
  Archive,
  Camera,
  Wrench,
  ExternalLink,
  Loader2,
  UserCheck,
  HelpCircle,
} from 'lucide-react';
import { logoutAdmin, clearAdminCookie } from '@/actions/auth';
import {
  createRepairOrder,
  updateRepairOrder,
  deleteRepairOrder,
  confirmQuoteOrder,
} from '@/actions/orders';
import { createGalleryItem, deleteGalleryItem } from '@/actions/gallery';
import { formatMXN, NOVATEC_INFO } from '@/lib/utils';
import type { GalleryItem, OrderStatus, RepairOrder } from '@/types/workshop';



interface AdminDashboardProps {
  initialOrders: RepairOrder[];
  initialGallery: GalleryItem[];
}

export function AdminDashboard({ initialOrders, initialGallery }: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<'ordenes' | 'galeria'>('ordenes');
  const [statusFilter, setStatusFilter] = useState<'todos' | OrderStatus>('todos');
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [isPending, startTransition] = useTransition();

  function showMessage(type: 'ok' | 'err', text: string) {
    setFeedback({ type, text });
    setTimeout(() => setFeedback(null), 4000);
  }

  function handleCreateOrder(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const formData = new FormData(form);

    startTransition(async () => {
      const res = await createRepairOrder(formData);
      if (res.success) {
        form.reset();
        showMessage('ok', 'Orden registrada correctamente.');
      } else {
        showMessage('err', res.error ?? 'Error al crear la orden.');
      }
    });
  }

  const [tabVerified, setTabVerified] = useState(false);

  useEffect(() => {
    if (sessionStorage.getItem('nt_admin_tab') !== '1') {
      logoutAdmin();
      return;
    }

    setTabVerified(true);

    const handleLeave = () => {
      sessionStorage.removeItem('nt_admin_tab');
      void clearAdminCookie();
    };

    window.addEventListener('pagehide', handleLeave);
    window.addEventListener('popstate', handleLeave);

    return () => {
      window.removeEventListener('pagehide', handleLeave);
      window.removeEventListener('popstate', handleLeave);
    };
  }, []);

  function handleCreateGallery(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const formData = new FormData(form);

    startTransition(async () => {
      const res = await createGalleryItem(formData);
      if (res.success) {
        form.reset();
        showMessage('ok', 'Trabajo subido a Cloudinary y publicado en la galería.');
      } else {
        showMessage('err', res.error ?? 'Error al subir las fotos.');
      }
    });
  }

  const pendingConfirmCount = initialOrders.filter((o) => o.status === 'por_confirmar').length;
  const receivedCount = initialOrders.filter((o) => o.status === 'recibido').length;
  const readyCount = initialOrders.filter((o) => o.status === 'listo').length;

  const filteredOrders =
    statusFilter === 'todos'
      ? initialOrders
      : initialOrders.filter((o) => o.status === statusFilter);

  return (
    <div className="min-h-screen">
      <header className="nt-section" style={{ backgroundColor: 'var(--nt-bg-surface)' }}>
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <div>
            <h1 className="text-xl font-extrabold nt-title">
              Administración · {NOVATEC_INFO.name}
            </h1>
            <p className="text-xs nt-muted">Gestión de folios, cotizaciones y galería</p>
          </div>

          <div className="flex items-center gap-3">
            <Link href="/" target="_blank" className="nt-btn-secondary px-3.5 py-2 text-xs">
              Ver web
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>

            <form action={logoutAdmin}>
              <button type="submit" className="nt-btn-danger px-3.5 py-2 text-xs">
                <LogOut className="h-3.5 w-3.5" />
                Salir
              </button>
            </form>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        {feedback && (
          <div
            className={`mb-6 px-4 py-3 text-sm font-medium ${
              feedback.type === 'ok' ? 'nt-alert-success' : 'nt-alert-error'
            }`}
          >
            {feedback.text}
          </div>
        )}

        {/* Pestañas principales */}
        <div className="mb-8 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => setActiveTab('ordenes')}
            className={`px-5 py-2.5 text-sm ${
              activeTab === 'ordenes' ? 'nt-btn-primary' : 'nt-btn-secondary'
            }`}
          >
            <Wrench className="h-4 w-4" />
            Órdenes ({initialOrders.length})
            {pendingConfirmCount > 0 && (
              <span className="ml-1 rounded-full bg-amber-500 px-2 py-0.5 text-xs font-extrabold text-white">
                {pendingConfirmCount} por confirmar
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('galeria')}
            className={`px-5 py-2.5 text-sm ${
              activeTab === 'galeria' ? 'nt-btn-primary' : 'nt-btn-secondary'
            }`}
          >
            <Camera className="h-4 w-4" />
            Galería Antes/Después ({initialGallery.length})
          </button>
        </div>

        {activeTab === 'ordenes' && (
          <div className="grid gap-8 lg:grid-cols-12">
            {/* Formulario registro directo */}
            <div className="lg:col-span-4">
              <div className="nt-card p-6">
                <h2 className="flex items-center gap-2 text-lg font-bold nt-title">
                  <Plus className="h-5 w-5 nt-accent" />
                  Registrar equipo directo
                </h2>

                <form onSubmit={handleCreateOrder} className="mt-4 space-y-3.5">
                  <div>
                    <label className="mb-1 block text-xs font-medium nt-muted">
                      Folio (déjalo vacío para automático)
                    </label>
                    <input
                      name="folio"
                      type="text"
                      placeholder="Automático (ej. NT-103)"
                      className="nt-input px-3.5 py-2.5 font-mono text-sm uppercase"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-medium nt-muted">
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
                    <label className="mb-1 block text-xs font-medium nt-muted">Categoría</label>
                    <select name="device_category" className="nt-input px-3.5 py-2.5 text-sm">
                      <option value="celular">Celular</option>
                      <option value="computadora">Computadora / Laptop</option>
                      <option value="control">Control de consola</option>
                      <option value="soldadura">Soldadura con cautín</option>
                      <option value="mantenimiento">Mantenimiento</option>
                    </select>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-medium nt-muted">
                      Modelo del equipo *
                    </label>
                    <input
                      name="device_model"
                      type="text"
                      required
                      placeholder="Ej. Control Xbox Series / Redmi Note 13"
                      className="nt-input px-3.5 py-2.5 text-sm"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-medium nt-muted">
                      Total a pagar (MXN)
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
                    <label className="mb-1 block text-xs font-medium nt-muted">
                      Observación visible al cliente
                    </label>
                    <textarea
                      name="technical_note"
                      rows={2}
                      placeholder="Equipo recibido en taller para revisión sin costo."
                      className="nt-input px-3.5 py-2.5 text-sm"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isPending}
                    className="nt-btn-primary w-full px-4 py-3 text-sm"
                  >
                    {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Guardar folio'}
                  </button>
                </form>
              </div>
            </div>

            {/* Listado y filtros */}
            <div className="space-y-4 lg:col-span-8">
              <div className="flex flex-wrap gap-2">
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
              </div>

              {filteredOrders.length === 0 ? (
                <div className="nt-card border-dashed p-8 text-center text-sm nt-muted">
                  No hay órdenes en esta categoría.
                </div>
              ) : (
                filteredOrders.map((order) => (
                  <OrderAdminCard key={order.id} order={order} onFeedback={showMessage} />
                ))
              )}
            </div>
          </div>
        )}

        {activeTab === 'galeria' && (
          <div className="grid gap-8 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <div className="nt-card p-6">
                <h2 className="flex items-center gap-2 text-lg font-bold nt-title">
                  <Camera className="h-5 w-5 nt-accent" />
                  Subir trabajo (Antes y Después)
                </h2>

                <form onSubmit={handleCreateGallery} className="mt-4 space-y-3.5">
                  <div>
                    <label className="mb-1 block text-xs font-medium nt-muted">
                      Título del trabajo *
                    </label>
                    <input
                      name="title"
                      type="text"
                      required
                      placeholder="Ej. Cambio de puerto HDMI en PS5"
                      className="nt-input px-3.5 py-2.5 text-sm"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-medium nt-muted">Categoría *</label>
                    <select name="category" className="nt-input px-3.5 py-2.5 text-sm">
                      <option value="soldadura">Soldadura con cautín</option>
                      <option value="control">Control de consola</option>
                      <option value="computadora">Computadora / Laptop</option>
                      <option value="celular">Celular</option>
                      <option value="mantenimiento">Mantenimiento</option>
                    </select>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-medium nt-muted">
                      Descripción corta *
                    </label>
                    <textarea
                      name="description"
                      rows={2}
                      required
                      placeholder="Reconstrucción de pistas y soldadura limpia de conector nuevo."
                      className="nt-input px-3.5 py-2.5 text-sm"
                    />
                  </div>

                  <div>
                    <label
                      className="mb-1 block text-xs font-medium"
                      style={{ color: 'var(--nt-danger)' }}
                    >
                      1. Foto ANTES *
                    </label>
                    <input
                      name="before_image"
                      type="file"
                      accept="image/*"
                      required
                      className="nt-input px-3 py-2 text-xs"
                    />
                  </div>

                  <div>
                    <label
                      className="mb-1 block text-xs font-medium"
                      style={{ color: 'var(--nt-whatsapp)' }}
                    >
                      2. Foto DESPUÉS *
                    </label>
                    <input
                      name="after_image"
                      type="file"
                      accept="image/*"
                      required
                      className="nt-input px-3 py-2 text-xs"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isPending}
                    className="nt-btn-whatsapp w-full px-4 py-3 text-sm"
                  >
                    {isPending ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Subiendo fotos...
                      </>
                    ) : (
                      'Publicar en galería'
                    )}
                  </button>
                </form>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
              {initialGallery.map((item) => (
                <div key={item.id} className="nt-card overflow-hidden">
                  <div
                    className="grid grid-cols-2 gap-1 p-1"
                    style={{ backgroundColor: 'var(--nt-bg-page)' }}
                  >
                    <div className="relative aspect-[4/3]">
                      <Image
                        src={item.before_image_url}
                        alt={item.title}
                        fill
                        sizes="200px"
                        className="rounded-lg object-cover"
                      />
                    </div>
                    <div className="relative aspect-[4/3]">
                      <Image
                        src={item.after_image_url}
                        alt={item.title}
                        fill
                        sizes="200px"
                        className="rounded-lg object-cover"
                      />
                    </div>
                  </div>
                  <div className="flex items-start justify-between gap-3 p-4">
                    <div>
                      <h3 className="font-bold nt-title">{item.title}</h3>
                      <p className="mt-1 text-xs nt-muted">{item.description}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        if (!confirm('¿Eliminar este trabajo de la galería?')) return;
                        startTransition(async () => {
                          const res = await deleteGalleryItem(item.id);
                          if (res.success) showMessage('ok', 'Trabajo eliminado.');
                        });
                      }}
                      className="nt-btn-danger p-2"
                      title="Eliminar"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

function OrderAdminCard({
  order,
  onFeedback,
}: {
  order: RepairOrder;
  onFeedback: (type: 'ok' | 'err', text: string) => void;
}) {
  const [status, setStatus] = useState<OrderStatus>(order.status);
  const [totalAmount, setTotalAmount] = useState<number>(order.total_amount);
  const [technicalNote, setTechnicalNote] = useState<string>(order.technical_note);
  const [isSaving, startSaving] = useTransition();

  function handleConfirmReception() {
    startSaving(async () => {
      const res = await confirmQuoteOrder(order.id);
      if (res.success) {
        setStatus('recibido');
        setTechnicalNote('Equipo recibido en taller para revisión sin costo.');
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

  // Vista especial cuando la cotización web aún está POR CONFIRMAR
  if (status === 'por_confirmar') {
    return (
      <div className="nt-card p-5" style={{ borderColor: 'var(--nt-warning)' }}>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-base font-bold nt-accent">{order.folio}</span>
              <span className="nt-status-received text-xs">
                <HelpCircle className="h-3.5 w-3.5" />
                Por confirmar
              </span>
            </div>
            <p className="mt-1 font-bold nt-title">{order.customer_name}</p>
            <p className="text-xs font-medium nt-muted">{order.device_model}</p>
            <p className="mt-2 text-sm nt-title">{technicalNote}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleDelete}
              disabled={isSaving}
              className="nt-btn-danger px-3 py-2 text-xs"
              title="Eliminar solicitud no confirmada"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Eliminar
            </button>

            <button
              type="button"
              onClick={handleConfirmReception}
              disabled={isSaving}
              className="nt-btn-whatsapp px-4 py-2 text-xs"
            >
              <UserCheck className="h-4 w-4" />
              Confirmar ingreso
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Vista normal cuando el equipo ya ingresó al taller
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
          <p className="text-xs nt-muted">{order.device_model}</p>
        </div>

        <span className="text-sm font-bold nt-title">{formatMXN(totalAmount)}</span>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs nt-muted">Estado visible al cliente</label>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as OrderStatus)}
            className="nt-input px-3 py-2 text-sm"
          >
            <option value="recibido">Recibido en taller</option>
            <option value="listo">Listo para entrega</option>
            <option value="entregado">Entregado (ocultar del rastreador)</option>
          </select>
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
              ? 'El cliente verá botón de confirmar recolección'
              : status === 'recibido'
              ? 'El cliente verá estado en taller'
              : 'Archivado'}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleDelete}
            disabled={isSaving}
            className="nt-btn-danger p-2"
            title="Eliminar orden"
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
        </div>
      </div>
    </div>
  );
}