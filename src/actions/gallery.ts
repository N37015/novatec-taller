'use server';

import { revalidatePath } from 'next/cache';
import { sql } from '@/lib/db';
import { uploadImageToCloudinary } from '@/lib/cloudinary';
import { isAdminAuthenticated } from '@/actions/auth';
import type { GalleryItem, ServiceCategory } from '@/types/workshop';

// READ
export async function getGalleryItems(): Promise<GalleryItem[]> {
  const rows = (await sql`
    SELECT *
    FROM gallery_items
    ORDER BY created_at DESC
  `) as unknown as GalleryItem[];

  return rows;
}

// CREATE
export async function createGalleryItem(
  formData: FormData
): Promise<{ success: boolean; error?: string }> {
  const authed = await isAdminAuthenticated();
  if (!authed) return { success: false, error: 'No autorizado.' };

  const title = String(formData.get('title') ?? '').trim();
  const category = String(formData.get('category') ?? 'soldadura') as ServiceCategory;
  const description = String(formData.get('description') ?? '').trim();
  const beforeFile = formData.get('before_image') as File | null;
  const afterFile = formData.get('after_image') as File | null;

  if (!title || !description || !beforeFile || beforeFile.size === 0 || !afterFile || afterFile.size === 0) {
    return { success: false, error: 'Completa todos los campos y selecciona ambas fotos.' };
  }

  try {
    const [beforeUrl, afterUrl] = await Promise.all([
      uploadImageToCloudinary(beforeFile),
      uploadImageToCloudinary(afterFile),
    ]);

    await sql`
      INSERT INTO gallery_items (title, category, description, before_image_url, after_image_url)
      VALUES (${title}, ${category}, ${description}, ${beforeUrl}, ${afterUrl})
    `;

    revalidatePath('/');
    revalidatePath('/admin/galeria');
    return { success: true };
  } catch (error) {
    console.error('Error al crear elemento de galería:', error);
    return { success: false, error: 'No se pudieron subir las imágenes.' };
  }
}

// UPDATE (edita texto/categoría y opcionalmente reemplaza fotos)
export async function updateGalleryItem(
  id: number,
  formData: FormData
): Promise<{ success: boolean; error?: string }> {
  const authed = await isAdminAuthenticated();
  if (!authed) return { success: false, error: 'No autorizado.' };

  const title = String(formData.get('title') ?? '').trim();
  const category = String(formData.get('category') ?? 'soldadura') as ServiceCategory;
  const description = String(formData.get('description') ?? '').trim();
  const currentBeforeUrl = String(formData.get('current_before_url') ?? '');
  const currentAfterUrl = String(formData.get('current_after_url') ?? '');

  const newBeforeFile = formData.get('before_image') as File | null;
  const newAfterFile = formData.get('after_image') as File | null;

  if (!title || !description) {
    return { success: false, error: 'El título y la descripción son obligatorios.' };
  }

  try {
    const beforeUrl =
      newBeforeFile && newBeforeFile.size > 0
        ? await uploadImageToCloudinary(newBeforeFile)
        : currentBeforeUrl;

    const afterUrl =
      newAfterFile && newAfterFile.size > 0
        ? await uploadImageToCloudinary(newAfterFile)
        : currentAfterUrl;

    await sql`
      UPDATE gallery_items
      SET
        title = ${title},
        category = ${category},
        description = ${description},
        before_image_url = ${beforeUrl},
        after_image_url = ${afterUrl}
      WHERE id = ${id}
    `;

    revalidatePath('/');
    revalidatePath('/admin/galeria');
    return { success: true };
  } catch (error) {
    console.error('Error al actualizar galería:', error);
    return { success: false, error: 'No se pudieron guardar los cambios.' };
  }
}

// DELETE
export async function deleteGalleryItem(
  id: number
): Promise<{ success: boolean; error?: string }> {
  const authed = await isAdminAuthenticated();
  if (!authed) return { success: false, error: 'No autorizado.' };

  try {
    await sql`DELETE FROM gallery_items WHERE id = ${id}`;
    revalidatePath('/');
    revalidatePath('/admin/galeria');
    return { success: true };
  } catch (error) {
    console.error('Error al eliminar de galería:', error);
    return { success: false, error: 'No se pudo eliminar el trabajo.' };
  }
}