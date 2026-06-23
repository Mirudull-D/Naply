import { getOrdersFromDB } from '@/lib/db';
import OrdersClient from './OrdersClient';

export const dynamic = 'force-dynamic';

export default async function OrdersPage() {
  const orders = await getOrdersFromDB();
  return <OrdersClient initialOrders={orders || []} />;
}
