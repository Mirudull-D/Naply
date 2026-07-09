'use client';

import { useState } from 'react';
import Link from 'next/link';

export default function OrdersClient({ initialOrders }: { initialOrders: any[] }) {
  const [billFilter, setBillFilter] = useState('All Bills');
  const [dateFilter, setDateFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [customFrom, setCustomFrom] = useState('');
  const [customTo, setCustomTo] = useState('');

  const getBillType = (notes: string) => {
    if (!notes) return 'ONLINE';
    if (notes.includes('BILL TYPE: OFFLINE')) return 'OFFLINE';
    if (notes.includes('BILL TYPE: ONLINE')) return 'ONLINE';
    if (notes.includes('BILL TYPE: MANUAL')) return 'MANUAL';
    return 'ONLINE';
  };

  // Sort ALL orders chronologically (oldest first) to assign a stable invoice number based on creation history.
  const chronologicallySortedOrders = [...initialOrders].sort(
    (a, b) => new Date(a.created_at || 0).getTime() - new Date(b.created_at || 0).getTime()
  );

  const yearCounters: Record<string, number> = {};

  // Only show completed orders in the main POS Orders tab
  const completedOrders = chronologicallySortedOrders.filter(o => o.status?.toLowerCase() === 'completed');

  const ordersWithInvoice = completedOrders.map((order) => {
    let invoiceString = order.invoice_id || '';
    
    // Fallback if not found in DB (e.g. before backfill)
    if (!invoiceString && order.notes) {
      const match = order.notes.match(/INVOICE_ID:\s*(INV-\d{4}-\w{4,8})/i);
      if (match && match[1]) {
        invoiceString = match[1];
      }
    }
    
    // Ultimate fallback
    if (!invoiceString) {
      invoiceString = `INV-????-${order.id.split('-')[0].toUpperCase()}`;
    }

    return {
      ...order,
      invoiceString
    };
  });

  const filteredOrders = ordersWithInvoice.filter((order) => {
    const type = getBillType(order.notes);
    if (billFilter !== 'All Bills' && type.toUpperCase() !== billFilter.toUpperCase()) {
      return false;
    }
    
    const invString = order.invoiceString;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      const matchInv = invString.toLowerCase().includes(q);
      const matchName = order.customer_name?.toLowerCase().includes(q);
      const matchPhone = order.customer_phone?.includes(q);
      if (!matchInv && !matchName && !matchPhone) return false;
    }
    
    if (dateFilter !== 'All') {
      const d = new Date(order.created_at || 0);
      const now = new Date();
      if (dateFilter === 'Today') {
        if (d.getDate() !== now.getDate() || d.getMonth() !== now.getMonth() || d.getFullYear() !== now.getFullYear()) return false;
      } else if (dateFilter === 'This Week') {
        const day = now.getDay();
        const diffToMonday = day === 0 ? 6 : day - 1;
        const startOfWeek = new Date(now.getFullYear(), now.getMonth(), now.getDate() - diffToMonday);
        startOfWeek.setHours(0, 0, 0, 0);
        const endOfWeek = new Date(startOfWeek);
        endOfWeek.setDate(startOfWeek.getDate() + 6);
        endOfWeek.setHours(23, 59, 59, 999);
        if (d < startOfWeek || d > endOfWeek) return false;
      } else if (dateFilter === 'This Month') {
        if (d.getMonth() !== now.getMonth() || d.getFullYear() !== now.getFullYear()) return false;
      } else if (dateFilter === 'Custom Range') {
        if (customFrom && customTo) {
          const from = new Date(customFrom);
          const to = new Date(customTo);
          to.setHours(23, 59, 59, 999);
          if (d < from || d > to) return false;
        }
      }
    }
    
    return true;
  });

  // Display newest orders at the top
  const displayOrders = [...filteredOrders].sort((a, b) => {
    return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
  });

  const formatDate = (isoString: string) => {
    if (!isoString) return '-';
    const d = new Date(isoString);
    return `${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}`;
  };

  return (
    <div className="space-y-6 max-w-[1600px] mx-auto pb-8 -mt-2">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-4">
        <div className="flex items-center gap-3">
          <h1 className="text-xl md:text-2xl font-extrabold text-gray-900 tracking-tight">
            Order Management
          </h1>
        </div>
        <Link href="/admin/billing" className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl font-bold text-sm transition-colors flex items-center gap-2 shadow-sm">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 100 4 2 2 0 000-4z" /></svg>
          Open POS
        </Link>
      </div>

      {/* Filters Area */}
      <div className="bg-white rounded-3xl border-0 shadow-[0_4px_20px_rgb(0,0,0,0.03)] ring-1 ring-gray-100 p-6">
        
        <div className="flex flex-col xl:flex-row justify-between items-start xl:items-center gap-6">
          
          <div className="flex flex-col gap-4">
            {/* Bill Type Pills */}
            <div className="flex gap-2 flex-wrap items-center">
              <span className="text-xs font-bold text-gray-400 uppercase tracking-widest mr-2">Type</span>
              {['All Bills', 'Offline', 'Online'].map(f => (
                <button
                  key={f}
                  onClick={() => setBillFilter(f)}
                  className={`px-4 py-1.5 rounded-full text-xs font-bold transition-colors ${
                    billFilter === f ? 'bg-red-600 text-white shadow-sm' : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>

            {/* Date Pills */}
            <div className="flex gap-2 items-center flex-wrap">
              <span className="text-xs font-bold text-gray-400 uppercase tracking-widest mr-2">Date</span>
              {['Today', 'This Week', 'This Month', 'Custom Range'].map(d => (
                <button
                  key={d}
                  onClick={() => setDateFilter(d)}
                  className={`px-4 py-1.5 rounded-full text-xs font-bold transition-colors ${
                    dateFilter === d ? 'bg-gray-900 text-white shadow-sm' : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  {d}
                </button>
              ))}
              
              {dateFilter === 'Custom Range' && (
                <div className="flex items-center gap-2 ml-2 bg-gray-50 rounded-full px-3 py-1 border border-gray-200 shadow-inner">
                  <input
                    type="date"
                    value={customFrom}
                    onChange={e => setCustomFrom(e.target.value)}
                    className="bg-transparent border-none text-xs font-semibold focus:outline-none focus:ring-0 text-gray-700 w-auto cursor-pointer"
                  />
                  <span className="text-gray-400 text-xs font-bold">to</span>
                  <input
                    type="date"
                    value={customTo}
                    onChange={e => setCustomTo(e.target.value)}
                    className="bg-transparent border-none text-xs font-semibold focus:outline-none focus:ring-0 text-gray-700 w-auto cursor-pointer"
                  />
                </div>
              )}
              
              <button onClick={() => setDateFilter('All')} className="text-red-500 text-xs font-bold ml-3 hover:underline">
                Clear Dates
              </button>
            </div>
          </div>

          {/* Unified Search Bar */}
          <div className="w-full xl:w-80 relative shrink-0">
             <input
               type="text"
               placeholder="Search invoice, name, phone..."
               value={searchQuery}
               onChange={e => setSearchQuery(e.target.value)}
               className="w-full bg-white border border-gray-200 shadow-sm rounded-full pl-11 pr-4 py-3 text-sm font-semibold focus:ring-2 focus:ring-red-500/20 focus:border-red-500 outline-none transition-all placeholder:text-gray-400"
             />
             <svg className="w-5 h-5 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
          </div>

        </div>
      </div>

      {/* Table Area */}
      <div className="space-y-3">
        <div className="flex justify-between items-center px-1">
          <span className="text-xs font-bold text-gray-500">{displayOrders.length} result(s)</span>
          <button className="text-xs font-bold text-red-600 hover:underline flex items-center gap-1">
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
            Export CSV
          </button>
        </div>

        <div className="bg-white rounded-3xl border border-gray-100 overflow-x-auto shadow-sm">
          <table className="w-full text-left border-collapse min-w-[900px]">
            <thead>
              <tr className="border-b border-gray-100 text-[10px] font-extrabold text-gray-400 uppercase tracking-wider">
                <th className="p-5 font-bold">Invoice No</th>
                <th className="p-5 font-bold">Customer Name</th>
                <th className="p-5 font-bold">Phone</th>
                <th className="p-5 font-bold">Bill Type</th>
                <th className="p-5 font-bold">Coupon</th>
                <th className="p-5 font-bold">Discount</th>
                <th className="p-5 font-bold">Delivery</th>
                <th className="p-5 font-bold">Total</th>
                <th className="p-5 font-bold">Date</th>
                <th className="p-5 font-bold text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {displayOrders.length > 0 ? (
                displayOrders.map((order: any, i) => {
                  const type = getBillType(order.notes);
                  return (
                    <tr key={`${order.id}-${i}`} className="hover:bg-red-50/30 transition-colors">
                      <td className="p-5 text-xs font-bold text-red-600">
                        <div className="flex items-center gap-2">
                          <span>{order.invoiceString}</span>
                          <Link href={`/invoice/${order.id}`} target="_blank" className="p-1.5 bg-gray-50 hover:bg-red-50 text-gray-400 hover:text-red-600 rounded-md transition-colors" title="View Invoice">
                            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" /></svg>
                          </Link>
                        </div>
                      </td>
                      <td className="p-5 text-xs font-bold text-gray-800">{order.customer_name || 'Walk-in Customer'}</td>
                      <td className="p-5 text-xs font-semibold text-gray-600">{order.customer_phone || '-'}</td>
                      <td className="p-5">
                        <span className={`px-2 py-1 rounded-md text-[9px] font-extrabold uppercase ${
                          type === 'OFFLINE' ? 'bg-orange-100 text-orange-700' : 'bg-blue-100 text-blue-700'
                        }`}>
                          {type}
                        </span>
                      </td>
                      <td className="p-5 text-xs font-semibold text-gray-400">
                        {(() => {
                          if (!order.coupon_id) return '—';
                          if (!order.notes) return order.coupon_id;
                          const match = order.notes.match(/(?:Coupon:|Coupon Applied:\*?)\s*([A-Za-z0-9_-]+)/i);
                          return match && match[1] ? match[1] : order.coupon_id;
                        })()}
                      </td>
                      <td className="p-5 text-xs font-semibold text-gray-400">{order.discount_amount ? `₹${order.discount_amount}` : '—'}</td>
                      <td className="p-5 text-xs font-semibold text-gray-400">
                        {(() => {
                          if (!order.notes) return '—';
                          const match = order.notes.match(/Delivery:\s*₹([\d,]+)/);
                          return match && match[1] ? `₹${match[1]}` : '—';
                        })()}
                      </td>
                      <td className="p-5 text-xs font-bold text-gray-800">₹{(order.total_amount || 0).toLocaleString('en-IN')}</td>
                      <td className="p-5 text-xs font-semibold text-gray-500 whitespace-nowrap">{formatDate(order.created_at)}</td>
                      <td className="p-5 text-center">
                        <span className="bg-emerald-100 text-emerald-700 px-2.5 py-1 rounded-md text-[10px] font-extrabold uppercase border border-emerald-200/50">
                          {order.status || 'Completed'}
                        </span>
                      </td>
                    </tr>
                  )
                })
              ) : (
                <tr>
                  <td colSpan={10} className="p-8 text-center text-sm font-bold text-gray-400">
                    No orders found.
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
