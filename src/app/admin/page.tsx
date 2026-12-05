import { isAdminAuthenticated } from '@/actions/auth';
import { getAllOrdersForAdmin } from '@/actions/orders';
import { getGalleryItems } from '@/actions/gallery';
import { AdminLoginForm } from '@/components/admin/AdminLoginForm';
import { AdminDashboard } from '@/components/admin/AdminDashboard';

export const dynamic = 'force-dynamic';

export default async function AdminPage() {
  const authed = await isAdminAuthenticated();

  if (!authed) {
    return <AdminLoginForm />;
  }

  const [orders, gallery] = await Promise.all([
    getAllOrdersForAdmin(),
    getGalleryItems(),
  ]);

  return <AdminDashboard initialOrders={orders} initialGallery={gallery} />;
}