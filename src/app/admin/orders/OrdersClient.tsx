'use client';

import { useState } from 'react';
import Link from 'next/link';

export default function OrdersClient({ initialOrders }: { initialOrders: any[] }) {
  const [billFilter, setBillFilter] = useState('All Bills');
  const [dateFilter, setDateFilter] = useState('All');
  const [searchInvoice, setSearchInvoice] = useState('');
  const [searchName, setSearchName] = useState('');
  const [searchPhone, setSearchPhone] = useState('');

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

  const ordersWithInvoice = chronologicallySortedOrders.map((order) => {
    const year = new Date(order.created_at || new Date()).getFullYear().toString();
    if (!yearCounters[year]) {
      yearCounters[year] = 0;
    }
    yearCounters[year]++;
    return {
      ...order,
      invoice_number: yearCounters[year],
      invoice_year: year
    };
  });

  const filteredOrders = ordersWithInvoice.filter((order) => {
    const type = getBillType(order.notes);
    if (billFilter !== 'All Bills' && type.toUpperCase() !== billFilter.toUpperCase()) {
      return false;
    }
    
    const invString = `INV-${order.invoice_year}-${order.invoice_number.toString().padStart(4, '0')}`;
    if (searchInvoice && !invString.toLowerCase().includes(searchInvoice.toLowerCase())) return false;
    if (searchName && !order.customer_name?.toLowerCase().includes(searchName.toLowerCase())) return false;
    if (searchPhone && !order.customer_phone?.includes(searchPhone)) return false;
    
    return true;
  });

  // Display newest orders at the top (sort by year descending, then by invoice number descending)
  const displayOrders = [...filteredOrders].sort((a, b) => {
    if (a.invoice_year !== b.invoice_year) {
      return parseInt(b.invoice_year) - parseInt(a.invoice_year);
    }
    return b.invoice_number - a.invoice_number;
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
            Order Management <span className="text-gray-400 text-sm font-medium ml-1">(POS Bills only)</span>
          </h1>
        </div>
        <Link href="/admin/billing" className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl font-bold text-sm transition-colors flex items-center gap-2 shadow-sm">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 100 4 2 2 0 000-4z" /></svg>
          Open POS
        </Link>
      </div>

      {/* Filters Area */}
      <div className="bg-white rounded-3xl border-0 shadow-[0_4px_20px_rgb(0,0,0,0.03)] ring-1 ring-gray-100 p-6 space-y-5">
        
        {/* Bill Type Pills */}
        <div className="flex gap-2 flex-wrap">
          {['All Bills', 'Offline', 'Online', 'Manual'].map(f => (
            <button
              key={f}
              onClick={() => setBillFilter(f)}
              className={`px-4 py-1.5 rounded-full text-xs font-bold transition-colors ${
                billFilter === f ? 'bg-red-600 text-white' : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
              }`}
            >
              {f}
            </button>
          ))}
        </div>

        {/* Date Pills */}
        <div className="flex gap-2 items-center flex-wrap">
          {['Today', 'This Week', 'This Month', 'Custom Range'].map(d => (
            <button
              key={d}
              onClick={() => setDateFilter(d)}
              className={`px-4 py-1.5 rounded-full text-xs font-bold transition-colors ${
                dateFilter === d ? 'bg-red-600 text-white' : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
              }`}
            >
              {d}
            </button>
          ))}
          <button onClick={() => setDateFilter('All')} className="text-red-500 text-xs font-bold ml-2 hover:underline">
            Clear Dates
          </button>
        </div>

        {/* Search Row */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <input
            type="text"
            placeholder="Invoice / Bill No"
            value={searchInvoice}
            onChange={e => setSearchInvoice(e.target.value)}
            className="w-full bg-white border border-gray-800 rounded-xl px-4 py-2.5 text-sm font-semibold focus:ring-2 focus:ring-primary/20 outline-none"
          />
          <input
            type="text"
            placeholder="Customer Name"
            value={searchName}
            onChange={e => setSearchName(e.target.value)}
            className="w-full bg-gray-50 border-0 rounded-xl px-4 py-2.5 text-sm font-semibold focus:ring-2 focus:ring-primary/20 outline-none"
          />
          <input
            type="text"
            placeholder="Mobile Number"
            value={searchPhone}
            onChange={e => setSearchPhone(e.target.value)}
            className="w-full bg-gray-50 border-0 rounded-xl px-4 py-2.5 text-sm font-semibold focus:ring-2 focus:ring-primary/20 outline-none"
          />
          <input
            type="text"
            placeholder="dd-mm-yyyy"
            className="w-full bg-gray-50 border-0 rounded-xl px-4 py-2.5 text-sm font-semibold focus:ring-2 focus:ring-primary/20 outline-none"
          />
        </div>

        {/* Search Button */}
        <button className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-3 rounded-xl transition-colors text-sm flex justify-center items-center gap-2">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
          Search Bills
        </button>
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
                displayOrders.map((order, i) => {
                  const type = getBillType(order.notes);
                  const invoiceString = `INV-${order.invoice_year}-${order.invoice_number.toString().padStart(4, '0')}`;
                  return (
                    <tr key={order.id} className="hover:bg-red-50/30 transition-colors">
                      <td className="p-5 text-xs font-bold text-red-600">{invoiceString}</td>
                      <td className="p-5 text-xs font-bold text-gray-800">{order.customer_name || 'Walk-in Customer'}</td>
                      <td className="p-5 text-xs font-semibold text-gray-600">{order.customer_phone || '-'}</td>
                      <td className="p-5">
                        <span className={`px-2 py-1 rounded-md text-[9px] font-extrabold uppercase ${
                          type === 'OFFLINE' ? 'bg-orange-100 text-orange-700' : 'bg-blue-100 text-blue-700'
                        }`}>
                          {type}
                        </span>
                      </td>
                      <td className="p-5 text-xs font-semibold text-gray-400">{order.coupon_id || '—'}</td>
                      <td className="p-5 text-xs font-semibold text-gray-400">{order.discount_amount ? `₹${order.discount_amount}` : '—'}</td>
                      <td className="p-5 text-xs font-semibold text-gray-400">—</td>
                      <td className="p-5 text-sm font-extrabold text-gray-900">₹{order.total_amount?.toLocaleString('en-IN') || 0}</td>
                      <td className="p-5 text-xs font-semibold text-gray-600">{formatDate(order.created_at)}</td>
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
