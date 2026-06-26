import { supabaseAdmin } from '@/lib/db';
import UsersClient from './UsersClient';

export const dynamic = 'force-dynamic';

export default async function UsersPage() {
  const { data: users } = await supabaseAdmin
    .from('profiles')
    .select('*')
    .order('created_at', { ascending: false });

  return <UsersClient initialUsers={users || []} />;
}
