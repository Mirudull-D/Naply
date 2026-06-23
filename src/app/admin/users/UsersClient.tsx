'use client';

import { useState } from 'react';
import { supabase } from '@/lib/supabase/client';
import { useRouter } from 'next/navigation';

export default function UsersClient({ initialUsers }: { initialUsers: any[] }) {
  const router = useRouter();
  const [users, setUsers] = useState(initialUsers);
  const [searchQuery, setSearchQuery] = useState('');

  const refreshUsers = async () => {
    const { data } = await supabase.from('profiles').select('*').order('created_at', { ascending: false });
    if (data) setUsers(data);
    router.refresh();
  };

  const toggleRole = async (id: string, currentRole: string) => {
    if (confirm(`Are you sure you want to change this user's role?`)) {
      const newRole = currentRole === 'Admin' ? 'Customer' : 'Admin';
      await supabase.from('profiles').update({ role: newRole }).eq('id', id);
      refreshUsers();
    }
  };

  const filteredUsers = users.filter(user => {
    const searchStr = searchQuery.toLowerCase();
    return (
      (user.full_name && user.full_name.toLowerCase().includes(searchStr)) ||
      (user.email && user.email.toLowerCase().includes(searchStr)) ||
      (user.phone && user.phone.includes(searchStr))
    );
  });

  const formatDate = (dateString: string) => {
    if (!dateString) return '-';
    const d = new Date(dateString);
    return `${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}`;
  };

  return (
    <div className="space-y-6 max-w-[1600px] mx-auto pb-8 -mt-2">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-4">
        <h1 className="text-xl md:text-2xl font-extrabold text-gray-900 tracking-tight">
          User Management
        </h1>
        <button
          onClick={refreshUsers}
          className="px-4 py-2 bg-white border border-gray-200 text-gray-700 hover:bg-gray-50 rounded-xl font-bold text-sm transition-colors flex items-center gap-2 shadow-sm"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
          Refresh
        </button>
      </div>

      <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
        {/* Search Bar */}
        <div className="p-6 border-b border-gray-100">
          <div className="relative max-w-md">
            <svg className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="text"
              placeholder="Search by name or email..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-gray-50 border-0 rounded-xl pl-10 pr-4 py-3 text-sm font-semibold focus:ring-2 focus:ring-red-500/20 outline-none"
            />
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[900px]">
            <thead>
              <tr className="bg-[#FAF9F6] border-b border-[#E8E4DB] text-[10px] font-extrabold text-gray-500 uppercase tracking-wider">
                <th className="p-5 font-bold">Name</th>
                <th className="p-5 font-bold">Email</th>
                <th className="p-5 font-bold">Mobile</th>
                <th className="p-5 font-bold">Joined</th>
                <th className="p-5 font-bold">Role</th>
                <th className="p-5 font-bold">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredUsers.length > 0 ? (
                filteredUsers.map((user) => {
                  const isAdmin = user.role === 'Admin';
                  return (
                    <tr key={user.id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="p-5 text-sm font-bold text-gray-900">{user.full_name || 'Unknown'}</td>
                      <td className="p-5 text-sm font-semibold text-gray-500">{user.email || '—'}</td>
                      <td className="p-5 text-sm font-semibold text-gray-500">{user.phone || '—'}</td>
                      <td className="p-5 text-sm font-semibold text-gray-500">{formatDate(user.created_at)}</td>
                      <td className="p-5">
                        <span className={`px-2.5 py-1 rounded-md text-[10px] font-extrabold uppercase flex items-center w-max gap-1.5 ${
                          isAdmin ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-100 text-gray-600'
                        }`}>
                          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d={isAdmin ? "M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" : "M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"} />
                          </svg>
                          {user.role || 'Customer'}
                        </span>
                      </td>
                      <td className="p-5">
                        <button
                          onClick={() => toggleRole(user.id, user.role || 'Customer')}
                          className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all flex items-center gap-1.5 border ${
                            isAdmin 
                              ? 'bg-red-50 text-red-600 border-red-100 hover:bg-red-100' 
                              : 'bg-emerald-50 text-emerald-600 border-emerald-100 hover:bg-emerald-100'
                          }`}
                        >
                          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d={isAdmin ? "M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" : "M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"} />
                          </svg>
                          {isAdmin ? 'Remove Admin' : 'Make Admin'}
                        </button>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-sm font-bold text-gray-400">
                    No users found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
