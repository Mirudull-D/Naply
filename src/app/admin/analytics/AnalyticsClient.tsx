'use client';

import { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, Legend, BarChart, Bar 
} from 'recharts';

export default function AnalyticsClient({ initialInquiries }: { initialInquiries: any[] }) {
  const router = useRouter();
  const [period, setPeriod] = useState('All Time');
  const [activeTab, setActiveTab] = useState('Revenue');
  const [customFrom, setCustomFrom] = useState('');
  const [customTo, setCustomTo] = useState('');

  const now = new Date();
  const isToday = (d: Date) => !isNaN(d.getTime()) && d.getDate() === now.getDate() && d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  const isThisMonth = (d: Date) => !isNaN(d.getTime()) && d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();

  const filteredInquiries = useMemo(() => {
    // Process all orders for analytics so frontend orders show up immediately
    const actualOrders = initialInquiries;
    
    return actualOrders.filter(order => {
      if (!order.created_at) return false;
      const d = new Date(order.created_at);
      if (period === 'All Time') return true;
      if (period === 'Today') return isToday(d);
      if (period === 'This Week') {
        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
        return d >= sevenDaysAgo;
      }
      if (period === 'This Month') return isThisMonth(d);
      if (period === 'This Year') return d.getFullYear() === now.getFullYear();
      if (period === 'Custom' && customFrom && customTo) {
        const from = new Date(customFrom);
        const to = new Date(customTo);
        to.setHours(23, 59, 59, 999);
        return d >= from && d <= to;
      }
      return true;
    });
  }, [initialInquiries, period, customFrom, customTo]);

  // Aggregate Stats based on filteredInquiries
  let totalRevenue = 0;
  let todaysSales = 0; // always based on today for the "Today's Sales" card
  let completedBills = 0;
  let offlineBills = 0;
  let onlineBills = 0;
  let manualBills = 0;
  let monthlyRevenue = 0; // always based on this month
  let totalItemsSold = 0;
  
  const productCount: Record<string, number> = {};
  const categoryCount: Record<string, number> = {};

  // For the cards that should always reflect Today/Month regardless of filter, we check initialInquiries. 
  // Process all orders so new web orders are counted.
  initialInquiries.forEach(order => {
    const amt = order.total_amount || 0;
    const d = new Date(order.created_at || new Date());
    if (isToday(d)) todaysSales += amt;
    if (isThisMonth(d)) monthlyRevenue += amt;
  });

  filteredInquiries.forEach(order => {
    const amt = order.total_amount || 0;
    totalRevenue += amt;
    
    if (order.status?.toLowerCase() === 'completed') completedBills++;
    
    const notes = order.notes || '';
    if (notes.includes('OFFLINE')) offlineBills += amt;
    else if (notes.includes('MANUAL')) manualBills += amt;
    else onlineBills += amt;

    const items = order.order_items || order.inquiry_items || [];
    if (items && Array.isArray(items)) {
       items.forEach((item: any) => {
         const qty = item.quantity || 1;
         totalItemsSold += qty;
         
         const productName = item.variant?.mattress?.name || 'Unknown Product';
         productCount[productName] = (productCount[productName] || 0) + qty;
         
         const categoryName = item.variant?.mattress?.materials?.name || 'Mattresses';
         categoryCount[categoryName] = (categoryCount[categoryName] || 0) + qty;
       });
    }
  });

  // Top Product Calculation
  let topProduct = 'Unknown';
  let maxQty = 0;
  Object.keys(productCount).forEach(k => {
    if (productCount[k] > maxQty) {
      maxQty = productCount[k];
      topProduct = k; 
    }
  });
  
  // Top Category Calculation
  let topCategory = 'Mattresses';
  let maxCatQty = 0;
  Object.keys(categoryCount).forEach(k => {
    if (categoryCount[k] > maxCatQty) {
      maxCatQty = categoryCount[k];
      topCategory = k;
    }
  });

  // Chart Data Calculations
  // 1. Trend Chart (Adapts to period: days vs months)
  let trendData: any[] = [];
  if (period === 'All Time' || period === 'This Year') {
    trendData = [
      { name: 'Jan', value: 0 }, { name: 'Feb', value: 0 }, { name: 'Mar', value: 0 },
      { name: 'Apr', value: 0 }, { name: 'May', value: 0 }, { name: 'Jun', value: 0 },
      { name: 'Jul', value: 0 }, { name: 'Aug', value: 0 }, { name: 'Sep', value: 0 },
      { name: 'Oct', value: 0 }, { name: 'Nov', value: 0 }, { name: 'Dec', value: 0 }
    ];
    filteredInquiries.forEach(order => {
      const d = new Date(order.created_at);
      const m = d.getMonth();
      if (!isNaN(m) && trendData[m]) {
        trendData[m].value += order.total_amount || 0;
      }
    });
  } else {
    // Last 7 days or Days in month
    const daysMap: Record<string, number> = {};
    filteredInquiries.forEach(order => {
      const d = new Date(order.created_at);
      if (!isNaN(d.getTime())) {
        const dayStr = `${d.getDate()} ${d.toLocaleString('default', { month: 'short' })}`;
        daysMap[dayStr] = (daysMap[dayStr] || 0) + (order.total_amount || 0);
      }
    });
    trendData = Object.keys(daysMap).map(k => ({ name: k, value: daysMap[k] }));
    // If empty, add dummy
    if (trendData.length === 0) trendData = [{ name: 'Today', value: 0 }];
  }

  // 2. Pie Chart
  const pieData = [
    { name: 'Offline', value: offlineBills },
    { name: 'Online', value: onlineBills },
    { name: 'Manual', value: manualBills }
  ].filter(d => d.value > 0);
  
  // 3. Top Products Bar Chart
  const barData = Object.keys(productCount)
    .sort((a, b) => productCount[b] - productCount[a])
    .slice(0, 5)
    .map((k) => ({
      name: k.length > 15 ? k.substring(0, 15) + '...' : k,
      sales: productCount[k]
    }));
  if (barData.length === 0) {
    barData.push({ name: 'None', sales: 0 });
  }

  const COLORS = ['#ef4444', '#10b981', '#f59e0b', '#3b82f6', '#8b5cf6'];

  const statCards = [
    { title: 'Total Revenue', value: `₹${totalRevenue.toLocaleString('en-IN')}`, desc: 'For selected period', icon: '₹', color: 'text-green-600 bg-green-50' },
    { title: "Today's Sales", value: `₹${todaysSales.toLocaleString('en-IN')}`, desc: 'Completed today', icon: '↗', color: 'text-blue-600 bg-blue-50' },
    { title: 'Completed Bills', value: completedBills.toString(), desc: 'In selected period', icon: '🏆', color: 'text-emerald-600 bg-emerald-50' },
    { title: 'Offline Bills', value: `₹${offlineBills.toLocaleString('en-IN')}`, desc: 'Walk-in POS sales', icon: '₹', color: 'text-teal-600 bg-teal-50' },
    { title: 'Online Bills', value: `₹${onlineBills.toLocaleString('en-IN')}`, desc: 'Online checkout sales', icon: '₹', color: 'text-indigo-600 bg-indigo-50' },
    { title: 'Manual Bills', value: `₹${manualBills.toLocaleString('en-IN')}`, desc: 'Custom manual entries', icon: '🛒', color: 'text-orange-600 bg-orange-50' },
    { title: 'Monthly Revenue', value: `₹${monthlyRevenue.toLocaleString('en-IN')}`, desc: 'Current calendar month', icon: '📊', color: 'text-purple-600 bg-purple-50' },
    { title: 'Items Sold', value: totalItemsSold.toString(), desc: 'Total product volume', icon: '📦', color: 'text-cyan-600 bg-cyan-50' },
    { title: 'Top Category', value: topCategory, desc: 'Most volume driven', icon: '🛏️', color: 'text-rose-600 bg-rose-50' },
    { title: 'Top Product', value: topProduct, desc: 'Highest quantity sold', icon: '⭐', color: 'text-pink-600 bg-pink-50' },
  ];

  return (
    <div className="space-y-6 max-w-[1600px] mx-auto pb-10 -mt-2">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-4">
        <h1 className="text-xl md:text-2xl font-extrabold text-gray-900 tracking-tight flex items-center gap-3">
          <span className="w-1.5 h-7 bg-red-600 rounded-full inline-block shadow-[0_0_15px_rgba(220,38,38,0.5)]"></span>
          POS Analytics
        </h1>
        <button
          onClick={() => router.refresh()}
          className="px-5 py-2.5 bg-white border border-gray-200 text-gray-700 hover:bg-gray-50 rounded-xl font-bold text-sm transition-colors flex items-center gap-2 shadow-sm active:scale-95"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
          Refresh Data
        </button>
      </div>

      {/* Period Filters */}
      <div className="flex flex-wrap items-center gap-2 bg-white p-2 rounded-2xl border border-gray-100 shadow-[0_4px_20px_rgb(0,0,0,0.02)] w-full lg:w-max">
        <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-3 hidden sm:inline">Filter:</span>
        {['All Time', 'Today', 'This Week', 'This Month', 'This Year'].map(p => (
          <button
            key={p}
            onClick={() => setPeriod(p)}
            className={`flex-1 sm:flex-none px-3 sm:px-5 py-2 rounded-xl text-xs font-bold transition-all duration-300 ${
              period === p 
                ? 'bg-red-600 text-white shadow-md transform scale-105' 
                : 'bg-transparent text-gray-500 hover:bg-gray-50 hover:text-gray-900'
            }`}
          >
            {p}
          </button>
        ))}
        <button
          onClick={() => setPeriod('Custom')}
          className={`flex-1 sm:flex-none px-3 sm:px-5 py-2 rounded-xl text-xs font-bold transition-all duration-300 ${
            period === 'Custom'
              ? 'bg-gray-900 text-white shadow-md transform scale-105'
              : 'bg-transparent text-gray-500 hover:bg-gray-50 hover:text-gray-900'
          }`}
        >
          Custom
        </button>
        {period === 'Custom' && (
          <div className="flex items-center gap-2 pl-2 border-l border-gray-100">
            <input
              type="date"
              value={customFrom}
              onChange={e => setCustomFrom(e.target.value)}
              className="bg-gray-50 border border-gray-200 rounded-xl px-3 py-1.5 text-xs font-semibold text-gray-700 outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-300 cursor-pointer"
            />
            <span className="text-gray-300 font-bold">→</span>
            <input
              type="date"
              value={customTo}
              onChange={e => setCustomTo(e.target.value)}
              min={customFrom}
              className="bg-gray-50 border border-gray-200 rounded-xl px-3 py-1.5 text-xs font-semibold text-gray-700 outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-300 cursor-pointer"
            />
          </div>
        )}
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-4 sm:gap-8 border-b border-gray-200 px-2 overflow-x-auto no-scrollbar">
        {['Revenue', 'Products', 'Categories', 'Coupons'].map(t => (
          <button
            key={t}
            onClick={() => setActiveTab(t)}
            className={`pb-4 text-sm font-extrabold transition-all relative px-2 ${
              activeTab === t ? 'text-red-600' : 'text-gray-400 hover:text-gray-600'
            }`}
          >
            {t}
            {activeTab === t && (
              <span className="absolute bottom-0 left-0 right-0 h-1 bg-red-600 rounded-t-full shadow-[0_0_10px_rgba(220,38,38,0.5)]"></span>
            )}
          </button>
        ))}
      </div>

      {/* Premium Typography Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-5">
        {statCards.map((card, idx) => (
          <div key={idx} className="bg-white rounded-[24px] p-6 border border-gray-100 shadow-[0_4px_20px_rgb(0,0,0,0.02)] hover:shadow-[0_8px_30px_rgb(220,38,38,0.08)] hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between h-36 group cursor-default">
            <div className="flex justify-between items-start">
              <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{card.title}</span>
              <span className={`w-8 h-8 rounded-xl flex items-center justify-center text-sm shadow-inner transition-transform group-hover:scale-110 ${card.color}`}>
                {card.icon}
              </span>
            </div>
            <div className="mt-2">
              <h3 className="text-[26px] xl:text-3xl font-black text-gray-900 tracking-tighter group-hover:text-red-600 transition-colors truncate">
                {card.value}
              </h3>
              <p className="text-[10px] font-bold text-gray-400 mt-1 uppercase tracking-wider">{card.desc}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Advanced Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 pt-4">
        
        {/* Main Revenue Trend (Area Chart for premium look) */}
        <div className="lg:col-span-2 bg-white rounded-[32px] p-8 border border-gray-100 shadow-[0_4px_20px_rgb(0,0,0,0.02)]">
          <div className="flex justify-between items-center mb-8">
            <div>
              <h2 className="text-base font-black text-gray-900 tracking-tight">Revenue Trend</h2>
              <p className="text-xs font-bold text-gray-400 mt-1 uppercase tracking-wider">Based on {period.toLowerCase()} filter</p>
            </div>
            <div className="flex items-center gap-2 bg-red-50 px-3 py-1.5 rounded-full">
              <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></span>
              <span className="text-[10px] font-bold text-red-700 uppercase tracking-widest">Live</span>
            </div>
          </div>
          <div className="h-[320px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendData} margin={{ top: 5, right: 0, bottom: 0, left: -20 }}>
                <defs>
                  <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#dc2626" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#dc2626" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 11, fill: '#9ca3af', fontWeight: 700 }} 
                  dy={15} 
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 11, fill: '#9ca3af', fontWeight: 700 }} 
                  tickFormatter={(val) => `₹${val/1000}k`}
                  dx={-10}
                />
                <RechartsTooltip 
                  cursor={{ stroke: '#fca5a5', strokeWidth: 1, strokeDasharray: '4 4' }}
                  contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)', padding: '16px' }}
                  itemStyle={{ fontWeight: 900, color: '#dc2626', fontSize: '16px' }}
                  labelStyle={{ fontWeight: 800, color: '#6b7280', marginBottom: '8px', textTransform: 'uppercase', fontSize: '10px', letterSpacing: '0.05em' }}
                  formatter={(value: any) => [`₹${Number(value).toLocaleString('en-IN')}`, 'Revenue']}
                />
                <Area 
                  type="monotone" 
                  dataKey="value" 
                  stroke="#dc2626" 
                  strokeWidth={4} 
                  fillOpacity={1} 
                  fill="url(#colorValue)" 
                  activeDot={{ r: 6, strokeWidth: 4, stroke: '#fff', fill: '#dc2626', style: { filter: 'drop-shadow(0 0 8px rgba(220,38,38,0.6))' } }} 
                  animationDuration={1500}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Bill Type Distribution */}
        <div className="bg-white rounded-[32px] p-8 border border-gray-100 shadow-[0_4px_20px_rgb(0,0,0,0.02)] flex flex-col">
          <h2 className="text-base font-black text-gray-900 tracking-tight mb-2">Distribution</h2>
          <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-6">Revenue by Bill Type</p>
          <div className="flex-1 min-h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={80}
                  outerRadius={110}
                  paddingAngle={8}
                  dataKey="value"
                  animationDuration={1500}
                  cornerRadius={10}
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} stroke="none" />
                  ))}
                </Pie>
                <RechartsTooltip 
                  contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)' }}
                  itemStyle={{ fontWeight: 900 }}
                  formatter={(value: any) => [`₹${Number(value).toLocaleString('en-IN')}`, 'Revenue']}
                />
                <Legend 
                  verticalAlign="bottom" 
                  height={36} 
                  iconType="circle"
                  wrapperStyle={{ fontSize: '11px', fontWeight: 800, textTransform: 'uppercase' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Top Products Bar Chart */}
        <div className="lg:col-span-3 bg-white rounded-[32px] p-8 border border-gray-100 shadow-[0_4px_20px_rgb(0,0,0,0.02)] mt-2">
          <div className="flex justify-between items-center mb-8">
            <div>
              <h2 className="text-base font-black text-gray-900 tracking-tight">Top Products by Volume</h2>
              <p className="text-xs font-bold text-gray-400 mt-1 uppercase tracking-wider">Best selling items across all categories</p>
            </div>
          </div>
          <div className="h-[280px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData} margin={{ top: 5, right: 0, bottom: 5, left: -20 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 11, fill: '#9ca3af', fontWeight: 700 }} 
                  dy={10} 
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 11, fill: '#9ca3af', fontWeight: 700 }} 
                  dx={-10}
                />
                <RechartsTooltip 
                  cursor={{ fill: '#fef2f2' }}
                  contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1)', padding: '16px' }}
                  itemStyle={{ fontWeight: 900, color: '#dc2626', fontSize: '16px' }}
                  labelStyle={{ fontWeight: 800, color: '#6b7280', marginBottom: '8px', textTransform: 'uppercase', fontSize: '10px' }}
                />
                <Bar 
                  dataKey="sales" 
                  fill="#ef4444" 
                  radius={[8, 8, 0, 0]} 
                  barSize={40}
                  animationDuration={1500}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>
    </div>
  );
}
