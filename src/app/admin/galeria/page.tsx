import { getGalleryItems } from '@/actions/gallery';
import { GalleryCrudManager } from '@/components/admin/GalleryCrudManager';

export const dynamic = 'force-dynamic';

export default async function AdminGaleriaPage() {
  const items = await getGalleryItems();
  return <GalleryCrudManager initialItems={items} />;
}