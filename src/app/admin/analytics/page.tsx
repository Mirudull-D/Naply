import { createClient } from '@/lib/supabase/server';
import AnalyticsClient from './AnalyticsClient';

export const dynamic = 'force-dynamic';

export default async function AnalyticsPage() {
  const supabase = await createClient();
  const { data: inquiries } = await supabase.from('inquiries').select('*, inquiry_items(*)');
  return <AnalyticsClient initialInquiries={inquiries || []} />;
}
