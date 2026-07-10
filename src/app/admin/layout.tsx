'use client';

import Link from 'next/link';
import AdminSidebar from './AdminSidebar';
import { useState } from 'react';

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isDesktopSidebarOpen, setIsDesktopSidebarOpen] = useState(true);

  return (
    <div className="w-full bg-slate-50 min-h-screen flex">
      {/* Desktop Sidebar */}
      <AdminSidebar 
        className={`hidden md:flex transition-all duration-300 ${isDesktopSidebarOpen ? 'w-64' : 'w-20'}`} 
        isCollapsed={!isDesktopSidebarOpen}
        onToggle={() => setIsDesktopSidebarOpen(!isDesktopSidebarOpen)}
      />

      {/* Mobile Sidebar */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          {/* Backdrop */}
          <div className="fixed inset-0 bg-black/50 transition-opacity" onClick={() => setIsMobileMenuOpen(false)} />
          
          {/* Sidebar */}
          <div className="relative flex w-64 max-w-xs flex-1 bg-white">
            <div className="absolute right-4 top-4 z-50">
              <button
                type="button"
                className="flex h-8 w-8 items-center justify-center rounded-lg hover:bg-gray-100 text-gray-500 hover:text-gray-700 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-red-600 transition-colors"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                <span className="sr-only">Close sidebar</span>
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <AdminSidebar className="flex w-full" onLinkClick={() => setIsMobileMenuOpen(false)} />
          </div>
        </div>
      )}

      {/* Main Container */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Navbar */}
        <header className="bg-white border-b border-gray-200 h-16 sticky top-0 z-40 px-4 sm:px-8 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              type="button"
              className="-ml-0.5 -mt-0.5 inline-flex h-12 w-12 items-center justify-center rounded-md text-gray-500 hover:text-gray-900 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-primary md:hidden"
              onClick={() => setIsMobileMenuOpen(true)}
            >
              <span className="sr-only">Open sidebar</span>
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
              </svg>
            </button>
            <Link href="/admin/whatsapp" className="md:hidden flex items-center gap-2">
              <img src="/logo.svg" alt="Palani Logo" className="h-8 w-auto object-contain" />
              <span className="font-playfair text-xl font-black text-primary-dark">Palani</span>
            </Link>
            <h1 className="text-lg font-bold text-gray-800 tracking-tight hidden sm:block">Dashboard</h1>
          </div>
          
          <div className="flex items-center gap-6">
            <Link href="/" className="text-sm font-bold text-gray-500 hover:text-red-600 transition-colors flex items-center gap-1">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
              View Store
            </Link>
            <div className="w-9 h-9 rounded-full bg-red-100 flex items-center justify-center text-red-600 font-bold shadow-inner">A</div>
          </div>
        </header>

        {/* Content Area */}
        <main className="flex-1 p-4 sm:p-8 flex flex-col">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 md:p-6 flex-1">
            {children}
          </div>
          
          {/* Admin Footer */}
          <div className="mt-8 pt-6 border-t border-gray-200 flex flex-col md:flex-row justify-between items-center gap-4 text-[10px] font-bold text-gray-500 uppercase tracking-widest shrink-0">
            <span>© {new Date().getFullYear()} ALL RIGHTS RESERVED. PALANI BED HOUSE.</span>
            <span>POWERED BY <span className="text-red-600">CENEXA SYSTEMS</span> ©{new Date().getFullYear()}</span>
            <span className="text-red-600 italic tracking-normal text-xs font-serif">• PREMIUM SLEEP EXPERIENCES.</span>
          </div>
        </main>
      </div>
    </div>
  );
}
