'use server';

import { revalidatePath } from 'next/cache';
import { sql } from '@/lib/db';
import { uploadImageToCloudinary } from '@/lib/cloudinary';
import { isAdminAuthenticated } from '@/actions/auth';
import type { GalleryItem, ServiceCategory } from '@/types/workshop';

export async function getGalleryItems(): Promise<GalleryItem[]> {
  try {
    const rows = (await sql`
      SELECT *
      FROM gallery_items
      ORDER BY created_at DESC
    `) as GalleryItem[];

    return rows;
  } catch (error) {
    console.error('Error al cargar galería:', error);
    return [];
  }
}

export async function createGalleryItem(formData: FormData): Promise<{ success: boolean; error?: string }> {
  const authed = await isAdminAuthenticated();
  if (!authed) return { success: false, error: 'No autorizado.' };

  const title = String(formData.get('title') ?? '').trim();
  const category = String(formData.get('category') ?? 'soldadura') as ServiceCategory;
  const description = String(formData.get('description') ?? '').trim();
  const beforeFile = formData.get('before_image') as File | null;
  const afterFile = formData.get('after_image') as File | null;

  if (!title || !description || !beforeFile || !afterFile || beforeFile.size === 0 || afterFile.size === 0) {
    return { success: false, error: 'Completa todos los campos y selecciona ambas fotos (Antes y Después).' };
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
    revalidatePath('/admin');
    return { success: true };
  } catch (error) {
    console.error('Error al subir trabajo a galería:', error);
    return { success: false, error: 'Error al subir las imágenes. Verifica tus credenciales de Cloudinary.' };
  }
}

export async function deleteGalleryItem(id: number): Promise<{ success: boolean; error?: string }> {
  const authed = await isAdminAuthenticated();
  if (!authed) return { success: false, error: 'No autorizado.' };

  try {
    await sql`DELETE FROM gallery_items WHERE id = ${id}`;
    revalidatePath('/');
    revalidatePath('/admin');
    return { success: true };
  } catch (error) {
    console.error('Error al eliminar trabajo de galería:', error);
    return { success: false, error: 'No se pudo eliminar el trabajo.' };
  }
}