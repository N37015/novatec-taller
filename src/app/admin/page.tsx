import { getAllOrdersForAdmin } from '@/actions/orders';
import { OrdersManager } from '@/components/admin/OrdersManager';

export const dynamic = 'force-dynamic';

export default async function AdminOrdersPage() {
  const orders = await getAllOrdersForAdmin();
  return <OrdersManager initialOrders={orders} />;
}