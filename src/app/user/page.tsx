'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { getUserOrdersAction } from '@/app/actions/orderActions';
import { useUserStore } from '@/store/userStore';
import { createClient } from '@/lib/supabase/client';

export default function UserDashboardPage() {
  const { user, profile, clearUser } = useUserStore();
  const [isClient, setIsClient] = useState(false);
  const [orders, setOrders] = useState<any[]>([]);
  const supabase = createClient();

  useEffect(() => {
    setIsClient(true);
    if (user) {
      // In production, we'd fetch orders based on user.id or email via Supabase
      const userNameForOrders = profile?.full_name || user.user_metadata?.full_name || user.user_metadata?.name || user.email?.split('@')[0] || 'Valued Customer';
      getUserOrdersAction(userNameForOrders).then(setOrders);
    }
  }, [user, profile]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    clearUser();
    window.location.href = '/login';
  };

  if (!isClient) return null;
  if (!user) return null;

  const displayName = profile?.full_name || user.user_metadata?.full_name || user.user_metadata?.name || user.email?.split('@')[0] || 'Valued Customer';

  return (
    <div className="min-h-screen bg-white">
      {/* Header Banner */}
      <div className="container-main pt-20 pb-10 md:pt-32 md:pb-16 border-b border-gray-100">
        <h1 className="text-5xl md:text-7xl font-light text-gray-900 tracking-tight">My Account</h1>
        <p className="text-gray-500 mt-4 text-xl font-light">Hi, {displayName}</p>
        <p className="text-gray-400 mt-1 text-sm">{user.email}</p>
      </div>

      <div className="container-main py-12 md:py-24">
        <div className="flex flex-col lg:flex-row gap-16 lg:gap-32 items-start">
          
          {/* Sidebar */}
          <div className="w-full lg:w-1/4">
            <nav className="flex flex-col space-y-6">
              <a href="#orders" className="text-lg font-medium text-gray-900 flex items-center gap-4 transition-colors">
                <span className="w-1.5 h-1.5 rounded-full bg-gray-900"></span>
                My Orders
              </a>
              <button onClick={handleLogout} className="text-lg font-medium text-gray-400 hover:text-gray-900 text-left flex items-center gap-4 transition-colors">
                <span className="w-1.5 h-1.5 rounded-full bg-transparent"></span>
                Logout
              </button>
            </nav>
          </div>

          {/* Main Content Area */}
          <div className="w-full lg:w-3/4">
            <section id="orders">
              <div className="flex items-end justify-between mb-12">
                <h2 className="text-3xl md:text-4xl font-light text-gray-900 tracking-tight">
                  Order History
                </h2>
                <span className="text-xs font-bold text-gray-400 tracking-[0.2em] uppercase">{orders.length} order{orders.length !== 1 && 's'}</span>
              </div>
              
              {orders.length === 0 ? (
                <div className="bg-[#f8f9fa] rounded-[2.5rem] p-12 md:p-24 text-center">
                  <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center mx-auto mb-8 shadow-sm">
                    <svg className="w-8 h-8 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" /></svg>
                  </div>
                  <h3 className="text-2xl md:text-3xl font-light text-gray-900 mb-4 tracking-tight">No orders yet.</h3>
                  <p className="text-gray-500 mb-12 max-w-md mx-auto font-light leading-relaxed text-lg">
                    When you place an order via WhatsApp or our secure checkout, it will appear here so you can easily track its status.
                  </p>
                  <Link 
                    href="/products" 
                    className="inline-flex items-center justify-center gap-3 bg-gray-900 hover:bg-black text-white font-medium py-4 px-10 rounded-full transition-all hover:-translate-y-0.5"
                  >
                    Browse Mattresses
                  </Link>
                </div>
              ) : (
                <div className="space-y-8">
                  {[...orders].reverse().map(order => (
                    <div key={order.id} className="bg-white border border-gray-100 rounded-[2rem] p-8 md:p-10 hover:shadow-[0_8px_30px_rgb(0,0,0,0.04)] transition-all duration-300">
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8 pb-8 border-b border-gray-100">
                        <div>
                          <p className="text-xs font-bold text-gray-400 uppercase tracking-[0.2em] mb-2">Order {order.id}</p>
                          <p className="text-lg text-gray-900 font-light">Placed on {new Date(order.createdAt).toLocaleDateString()}</p>
                        </div>
                        <div className="flex flex-col md:items-end gap-3">
                          <div className="text-left md:text-right">
                            <p className="text-2xl font-medium text-gray-900">₹{order.totalAmount?.toLocaleString('en-IN')}</p>
                          </div>
                          <div className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-[0.1em] ${
                            order.status === 'Pending' ? 'bg-yellow-50 text-yellow-700' :
                            order.status === 'Processing' ? 'bg-blue-50 text-blue-700' :
                            order.status === 'Completed' ? 'bg-green-50 text-green-700' :
                            order.status === 'Cancelled' ? 'bg-red-50 text-red-700' :
                            'bg-gray-50 text-gray-700'
                          }`}>
                            {order.status}
                          </div>
                        </div>
                      </div>
                      <div className="space-y-6">
                        {order.items?.map((item: any, i: number) => {
                          const parts = item.dimensions?.split(' x ') || [];
                          const dims = parts[0] || item.dimensions;
                          const height = parts[1] ? ` x ${parts[1]} inch` : '';
                          return (
                            <div key={i} className="flex justify-between items-start text-sm group">
                              <div className="flex gap-6">
                                <span className="font-medium text-gray-400 mt-0.5">{item.quantity}x</span>
                                <div>
                                  <p className="font-medium text-gray-900 text-base">{item.productName}</p>
                                  <p className="text-gray-500 mt-1 font-light">
                                    {item.sizeLabel} • {dims}{height}
                                  </p>
                                </div>
                              </div>
                              <div className="text-right">
                                <span className="font-medium text-gray-900 text-base">₹{(item.price * item.quantity).toLocaleString('en-IN')}</span>
                                {item.quantity > 1 && (
                                  <p className="text-gray-400 text-xs mt-1 font-light">₹{item.price.toLocaleString('en-IN')} each</p>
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
