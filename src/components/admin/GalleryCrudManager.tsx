'use client';

import { useState, useTransition } from 'react';
import Image from 'next/image';
import { Camera, Pencil, Trash2, Save, X, Loader2 } from 'lucide-react';
import {
  createGalleryItem,
  updateGalleryItem,
  deleteGalleryItem,
} from '@/actions/gallery';
import type { GalleryItem } from '@/types/workshop';

export function GalleryCrudManager({ initialItems }: { initialItems: GalleryItem[] }) {
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [isPending, startTransition] = useTransition();

  function showMessage(type: 'ok' | 'err', text: string) {
    setFeedback({ type, text });
    setTimeout(() => setFeedback(null), 4000);
  }

  function handleCreate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const formData = new FormData(form);

    startTransition(async () => {
      const res = await createGalleryItem(formData);
      if (res.success) {
        form.reset();
        showMessage('ok', 'Trabajo publicado en la galería.');
      } else {
        showMessage('err', res.error ?? 'Error al subir el trabajo.');
      }
    });
  }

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

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Formulario Crear */}
        <div className="lg:col-span-5">
          <div className="nt-card p-6">
            <h2 className="flex items-center gap-2 text-lg font-bold nt-title">
              <Camera className="h-5 w-5 nt-accent" />
              Nuevo trabajo (Antes y Después)
            </h2>

            <form onSubmit={handleCreate} className="mt-4 space-y-3.5">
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

        {/* Listado con Editar y Eliminar */}
        <div className="space-y-4 lg:col-span-7">
          {initialItems.length === 0 ? (
            <div className="nt-card border-dashed p-10 text-center text-sm nt-muted">
              Aún no hay trabajos publicados en la galería.
            </div>
          ) : (
            initialItems.map((item) => (
              <GalleryEditCard key={item.id} item={item} onFeedback={showMessage} />
            ))
          )}
        </div>
      </div>
    </div>
  );
}

function GalleryEditCard({
  item,
  onFeedback,
}: {
  item: GalleryItem;
  onFeedback: (type: 'ok' | 'err', text: string) => void;
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [isPending, startTransition] = useTransition();

  function handleUpdate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);

    startTransition(async () => {
      const res = await updateGalleryItem(item.id, formData);
      if (res.success) {
        setIsEditing(false);
        onFeedback('ok', 'Trabajo actualizado correctamente.');
      } else {
        onFeedback('err', res.error ?? 'Error al actualizar.');
      }
    });
  }

  function handleDelete() {
    if (!confirm(`¿Eliminar "${item.title}" de la galería?`)) return;
    startTransition(async () => {
      const res = await deleteGalleryItem(item.id);
      if (res.success) onFeedback('ok', 'Trabajo eliminado de la galería.');
    });
  }

  return (
    <div className="nt-card overflow-hidden">
      <div
        className="grid grid-cols-2 gap-1.5 p-1.5"
        style={{ backgroundColor: 'var(--nt-bg-page)' }}
      >
        <div className="relative aspect-[4/3]">
          <Image
            src={item.before_image_url}
            alt={`Antes: ${item.title}`}
            fill
            sizes="300px"
            className="rounded-lg object-cover"
          />
          <span
            className="absolute left-2 top-2 rounded px-2 py-0.5 text-[10px] font-bold uppercase text-white"
            style={{ backgroundColor: 'var(--nt-danger)' }}
          >
            Antes
          </span>
        </div>

        <div className="relative aspect-[4/3]">
          <Image
            src={item.after_image_url}
            alt={`Después: ${item.title}`}
            fill
            sizes="300px"
            className="rounded-lg object-cover"
          />
          <span
            className="absolute left-2 top-2 rounded px-2 py-0.5 text-[10px] font-bold uppercase text-white"
            style={{ backgroundColor: 'var(--nt-whatsapp)' }}
          >
            Después
          </span>
        </div>
      </div>

      {isEditing ? (
        <form onSubmit={handleUpdate} className="space-y-3 p-4">
          <input type="hidden" name="current_before_url" value={item.before_image_url} />
          <input type="hidden" name="current_after_url" value={item.after_image_url} />

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs nt-muted">Título *</label>
              <input
                name="title"
                type="text"
                required
                defaultValue={item.title}
                className="nt-input px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs nt-muted">Categoría *</label>
              <select
                name="category"
                defaultValue={item.category}
                className="nt-input px-3 py-2 text-sm"
              >
                <option value="soldadura">Soldadura con cautín</option>
                <option value="control">Control de consola</option>
                <option value="computadora">Computadora / Laptop</option>
                <option value="celular">Celular</option>
                <option value="mantenimiento">Mantenimiento</option>
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs nt-muted">Descripción *</label>
            <textarea
              name="description"
              rows={2}
              required
              defaultValue={item.description}
              className="nt-input px-3 py-2 text-sm"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs nt-muted">
                Cambiar foto ANTES (opcional)
              </label>
              <input
                name="before_image"
                type="file"
                accept="image/*"
                className="nt-input px-2.5 py-1.5 text-xs"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs nt-muted">
                Cambiar foto DESPUÉS (opcional)
              </label>
              <input
                name="after_image"
                type="file"
                accept="image/*"
                className="nt-input px-2.5 py-1.5 text-xs"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => setIsEditing(false)}
              disabled={isPending}
              className="nt-btn-secondary px-3.5 py-2 text-xs"
            >
              <X className="h-3.5 w-3.5" />
              Cancelar
            </button>

            <button
              type="submit"
              disabled={isPending}
              className="nt-btn-primary px-4 py-2 text-xs"
            >
              {isPending ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Save className="h-3.5 w-3.5" />
              )}
              Guardar cambios
            </button>
          </div>
        </form>
      ) : (
        <div className="flex items-start justify-between gap-3 p-4">
          <div>
            <span className="nt-badge mb-1.5 uppercase">{item.category}</span>
            <h3 className="font-bold nt-title">{item.title}</h3>
            <p className="mt-1 text-xs nt-muted">{item.description}</p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsEditing(true)}
              className="nt-btn-secondary p-2"
              title="Editar trabajo"
            >
              <Pencil className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={handleDelete}
              disabled={isPending}
              className="nt-btn-danger p-2"
              title="Eliminar trabajo"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}