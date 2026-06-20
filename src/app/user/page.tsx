'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { getUserOrdersAction } from '@/app/actions/orderActions';

export default function UserDashboardPage() {
  const [userName, setUserName] = useState<string | null>(null);
  const [isClient, setIsClient] = useState(false);
  const [orders, setOrders] = useState<any[]>([]);

  useEffect(() => {
    setIsClient(true);
    const cookies = document.cookie.split(';');
    const authCookie = cookies.find(c => c.trim().startsWith('auth_user='));
    if (authCookie) {
      const name = decodeURIComponent(authCookie.split('=')[1]);
      setUserName(name);
      getUserOrdersAction(name).then(setOrders);
    } else {
      window.location.href = '/login?redirect=/user';
    }
  }, []);

  const handleLogout = () => {
    document.cookie = 'auth_user=; path=/; max-age=0';
    window.location.href = '/login';
  };

  if (!isClient) return null;
  if (!userName) return null;

  return (
    <div className="min-h-screen bg-[#fcfcfc] pb-20">
      {/* Header Banner */}
      <div className="bg-primary text-white py-12">
        <div className="container-main">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight">My Account</h1>
              <p className="text-primary-100 mt-2 text-lg">Welcome back, {userName}!</p>
            </div>
          </div>
        </div>
      </div>

      <div className="container-main mt-8 md:mt-12">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl border border-gray-200 p-4 sticky top-24 shadow-sm">
              <nav className="space-y-1">
                <a href="#orders" className="flex items-center gap-3 px-4 py-3 bg-primary/5 text-primary rounded-lg font-bold">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" /></svg>
                  My Orders
                </a>
                <button onClick={handleLogout} className="w-full flex items-center gap-3 px-4 py-3 text-red-600 hover:bg-red-50 rounded-lg font-semibold transition-colors text-left">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
                  Logout
                </button>
              </nav>
            </div>
          </div>

          {/* Main Content Area */}
          <div className="lg:col-span-3 space-y-8">
            
            <section id="orders">
              <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                Order History
                <span className="text-sm font-medium bg-gray-100 text-gray-600 px-3 py-1 rounded-full">{orders.length} order{orders.length !== 1 && 's'}</span>
              </h2>
              
              {orders.length === 0 ? (
                <div className="bg-white border border-gray-200 rounded-2xl p-10 md:p-16 text-center shadow-sm">
                  <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-6">
                    <svg className="w-10 h-10 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" /></svg>
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-2">You haven't placed any orders yet</h3>
                  <p className="text-gray-500 mb-8 max-w-md mx-auto">
                    When you place an order via WhatsApp or our secure checkout, it will appear here so you can easily track its status.
                  </p>
                  <Link 
                    href="/products" 
                    className="inline-flex items-center justify-center gap-2 bg-primary hover:bg-primary-dark text-white font-bold py-3.5 px-8 rounded-xl transition-all shadow-md shadow-orange-200 active:scale-95"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                    Browse Mattresses
                  </Link>
                </div>
              ) : (
                <div className="space-y-4">
                  {[...orders].reverse().map(order => (
                    <div key={order.id} className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4 pb-4 border-b border-gray-100">
                        <div>
                          <h3 className="font-bold text-gray-900">Order {order.id}</h3>
                          <p className="text-sm text-gray-500">Placed on {new Date(order.createdAt).toLocaleDateString()}</p>
                        </div>
                        <div className="flex items-center gap-4">
                          <div className="text-right">
                            <p className="text-sm text-gray-500">Total Amount</p>
                            <p className="font-bold text-gray-900">₹{order.totalAmount?.toLocaleString('en-IN')}</p>
                          </div>
                          <div className={`px-3 py-1 rounded-full text-xs font-bold ${
                            order.status === 'Pending' ? 'bg-yellow-100 text-yellow-800' :
                            order.status === 'Processing' ? 'bg-blue-100 text-blue-800' :
                            order.status === 'Completed' ? 'bg-green-100 text-green-800' :
                            order.status === 'Cancelled' ? 'bg-red-100 text-red-800' :
                            'bg-gray-100 text-gray-800'
                          }`}>
                            {order.status}
                          </div>
                        </div>
                      </div>
                      <div className="space-y-3">
                        {order.items?.map((item: any, i: number) => {
                          const parts = item.dimensions?.split(' x ') || [];
                          const dims = parts[0] || item.dimensions;
                          const height = parts[1] ? ` x ${parts[1]} inch` : '';
                          return (
                            <div key={i} className="flex justify-between items-start text-sm bg-gray-50 p-3 rounded-lg border border-gray-100">
                              <div className="flex gap-3">
                                <span className="font-bold text-primary bg-primary/10 px-2 py-0.5 rounded-md h-fit">{item.quantity}x</span>
                                <div>
                                  <p className="font-bold text-gray-900">{item.productName}</p>
                                  <p className="text-gray-500 text-xs mt-0.5">
                                    {item.sizeLabel} • {dims}{height}
                                  </p>
                                </div>
                              </div>
                              <div className="text-right">
                                <span className="font-bold text-gray-900">₹{(item.price * item.quantity).toLocaleString('en-IN')}</span>
                                {item.quantity > 1 && (
                                  <p className="text-gray-400 text-xs mt-0.5">₹{item.price.toLocaleString('en-IN')} each</p>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

          </div>
        </div>
      </div>
    </div>
  );
}
