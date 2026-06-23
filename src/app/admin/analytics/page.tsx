import { getOrdersFromDB } from '@/lib/db';
import AnalyticsClient from './AnalyticsClient';

export const dynamic = 'force-dynamic';

export default async function AnalyticsPage() {
  const orders = await getOrdersFromDB();
  return <AnalyticsClient initialInquiries={orders || []} />;
}
