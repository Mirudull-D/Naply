import Link from 'next/link';
import { getProductsFromDB, getOrdersFromDB } from '@/lib/db';
import StatusDropdown from '@/components/StatusDropdown';

export default async function AdminDashboard() {
  const products = await getProductsFromDB();
  const orders = await getOrdersFromDB();
  
  const totalProducts = products.length;
  const totalVariants = products.reduce((acc, p) => acc + (p.sizes?.length || 0), 0);
  const activeCategories = new Set(products.map(p => p.category)).size;
  const totalOrders = orders.length;

  return (
    <div>
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900">Store Overview</h2>
        <p className="text-sm text-gray-500 mt-1">Welcome back. Here is what is happening with your store today.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6 mb-8">
        {/* Stat Card 1 */}
        <div className="bg-gradient-to-br from-orange-50 to-orange-100/50 rounded-2xl p-6 border border-orange-100 shadow-sm relative overflow-hidden group">
          <div className="absolute -right-6 -top-6 w-24 h-24 bg-orange-500/10 rounded-full group-hover:scale-150 transition-transform duration-500 ease-out"></div>
          <div className="flex justify-between items-start relative z-10">
            <div>
              <p className="text-sm font-medium text-orange-800/70 mb-1">Total Products</p>
              <h3 className="text-3xl font-bold text-orange-900">{totalProducts}</h3>
            </div>
            <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center shadow-sm text-orange-500">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" /></svg>
            </div>
          </div>
        </div>

        {/* Stat Card 2 */}
        <div className="bg-gradient-to-br from-blue-50 to-blue-100/50 rounded-2xl p-6 border border-blue-100 shadow-sm relative overflow-hidden group">
          <div className="absolute -right-6 -top-6 w-24 h-24 bg-blue-500/10 rounded-full group-hover:scale-150 transition-transform duration-500 ease-out"></div>
          <div className="flex justify-between items-start relative z-10">
            <div>
              <p className="text-sm font-medium text-blue-800/70 mb-1">Total Variants</p>
              <h3 className="text-3xl font-bold text-blue-900">{totalVariants}</h3>
            </div>
            <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center shadow-sm text-blue-500">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" /></svg>
            </div>
          </div>
        </div>

        {/* Stat Card 3 */}
        <div className="bg-gradient-to-br from-emerald-50 to-emerald-100/50 rounded-2xl p-6 border border-emerald-100 shadow-sm relative overflow-hidden group">
          <div className="absolute -right-6 -top-6 w-24 h-24 bg-emerald-500/10 rounded-full group-hover:scale-150 transition-transform duration-500 ease-out"></div>
          <div className="flex justify-between items-start relative z-10">
            <div>
              <p className="text-sm font-medium text-emerald-800/70 mb-1">Active Categories</p>
              <h3 className="text-3xl font-bold text-emerald-900">{activeCategories}</h3>
            </div>
            <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center shadow-sm text-emerald-500">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" /></svg>
            </div>
          </div>
        </div>

        {/* Stat Card 4 */}
        <div className="bg-gradient-to-br from-purple-50 to-purple-100/50 rounded-2xl p-6 border border-purple-100 shadow-sm relative overflow-hidden group">
          <div className="absolute -right-6 -top-6 w-24 h-24 bg-purple-500/10 rounded-full group-hover:scale-150 transition-transform duration-500 ease-out"></div>
          <div className="flex justify-between items-start relative z-10">
            <div>
              <p className="text-sm font-medium text-purple-800/70 mb-1">Total Orders</p>
              <h3 className="text-3xl font-bold text-purple-900">{totalOrders}</h3>
            </div>
            <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center shadow-sm text-purple-500">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" /></svg>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="px-6 py-5 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
          <h3 className="font-semibold text-gray-900">Quick Actions</h3>
        </div>
        <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Link href="/admin/products/new" className="flex items-center p-4 border border-gray-100 rounded-xl hover:border-orange-200 hover:shadow-md hover:-translate-y-1 transition-all bg-white group">
            <div className="w-12 h-12 rounded-full bg-orange-50 flex items-center justify-center text-orange-500 group-hover:bg-orange-500 group-hover:text-white transition-colors">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
            </div>
            <div className="ml-4">
              <h4 className="font-medium text-gray-900 group-hover:text-orange-600 transition-colors">Add New Product</h4>
              <p className="text-sm text-gray-500">Create a product and variants</p>
            </div>
          </Link>

          <Link href="/admin/products" className="flex items-center p-4 border border-gray-100 rounded-xl hover:border-blue-200 hover:shadow-md hover:-translate-y-1 transition-all bg-white group">
            <div className="w-12 h-12 rounded-full bg-blue-50 flex items-center justify-center text-blue-500 group-hover:bg-blue-500 group-hover:text-white transition-colors">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" /></svg>
            </div>
            <div className="ml-4">
              <h4 className="font-medium text-gray-900 group-hover:text-blue-600 transition-colors">Manage Inventory</h4>
              <p className="text-sm text-gray-500">View and edit existing products</p>
            </div>
          </Link>
        </div>
      </div>

      <div className="mt-8 bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="px-6 py-5 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
          <h3 className="font-semibold text-gray-900">Recent WhatsApp Orders</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 text-gray-500 text-sm font-semibold border-b border-gray-100">
                <th className="px-6 py-4">Order ID</th>
                <th className="px-6 py-4">Customer</th>
                <th className="px-6 py-4">Date</th>
                <th className="px-6 py-4">Items</th>
                <th className="px-6 py-4">Total</th>
                <th className="px-6 py-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {orders.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-gray-500">
                    No orders have been placed yet.
                  </td>
                </tr>
              ) : (
                [...orders].reverse().slice(0, 5).map((order: any) => (
                  <tr key={order.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-6 py-4 font-medium text-gray-900 text-sm">{order.id}</td>
                    <td className="px-6 py-4 text-gray-600 text-sm">{order.customerName}</td>
                    <td className="px-6 py-4 text-gray-500 text-sm">{new Date(order.createdAt).toLocaleDateString()}</td>
                    <td className="px-6 py-4 text-gray-600 text-sm">{order.items?.length || 0} items</td>
                    <td className="px-6 py-4 font-bold text-gray-900 text-sm">₹{order.totalAmount?.toLocaleString('en-IN')}</td>
                    <td className="px-6 py-4">
                      <StatusDropdown orderId={order.id} currentStatus={order.status} />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
