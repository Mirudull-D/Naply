"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { navItems } from "@/lib/mock-data";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";
import { useUserStore } from "@/store/userStore";
import { supabase } from "@/lib/supabase/client";
import { usePathname, useRouter } from "next/navigation";
export default function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [shopDropdown, setShopDropdown] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const { totalItems: cartTotal } = useCart();
  const { totalItems: wishlistTotal } = useWishlist();
  const { user, profile, clearUser } = useUserStore();

  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    clearUser();
    window.location.reload();
  };

  const displayName =
    profile?.full_name ||
    user?.user_metadata?.full_name ||
    user?.user_metadata?.name ||
    user?.email?.split("@")[0] ||
    "Account";

  if (pathname && pathname.startsWith("/admin")) {
    return null;
  }

  return (
    <header className="sticky top-0 z-50 bg-white shadow-sm print:hidden">
      <div className="bg-primary text-white text-xs md:text-sm">
        <div className="container-main flex items-center justify-between py-1.5 md:py-2">
          <div className="flex items-center gap-1 md:gap-2">
            <svg
              className="w-3.5 h-3.5 md:w-4 md:h-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
              />
            </svg>
            <a
              href="tel:8601710434"
              className="font-semibold hover:text-green-400  transition-colors"
            >
              86107 10434
            </a>
            <span className="px-1.5 opacity-70">/</span>
            <a
              href="tel:7200377455"
              className="font-semibold hover:text-green-500 transition-colors"
            >
              72003 77455
            </a>
          </div>
          <div className="hidden md:flex items-center gap-4">
            <span className="flex items-center gap-1">
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4"
                />
              </svg>
              Immediate Delivery across Tamil Nadu
            </span>
            <span className="flex items-center gap-1">
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
                />
              </svg>
              Genuine Kurl-on Products
            </span>
          </div>
        </div>
      </div>

      <nav className="w-full px-4 md:px-8 xl:px-12 relative">
        <div className="flex items-center justify-between h-16 md:h-20">
          <Link href="/" className="flex items-center shrink-0 z-10">
            <img src="/logo.svg" alt="Palani Bed House Logo" className="h-10 md:h-14 w-auto object-contain -mr-3 md:-mr-4" />
            <div className="flex flex-col items-start justify-center">
              <span className="font-playfair text-xl md:text-3xl font-black text-primary-dark leading-none tracking-tight">
                Palani
              </span>
              <span className="text-[0.55rem] md:text-xs font-bold text-gray-500 tracking-[0.2em] uppercase leading-none mt-1">
                Bed House
              </span>
            </div>
          </Link>

          <div className="hidden lg:flex items-center gap-8 absolute left-[47%] -translate-x-1/2">
            {navItems.map((item) => (
              <div
                key={item.label}
                className="relative group"
                onMouseEnter={() => item.children && setShopDropdown(true)}
                onMouseLeave={() => item.children && setShopDropdown(false)}
              >
                <Link
                  href={item.href}
                  className="text-gray-700 hover:text-primary font-medium transition-colors py-2 flex items-center gap-1.5"
                >
                  {item.label === "Inquiry" && (
                    <svg
                      className="w-4.5 h-4.5 text-gray-700 hover:text-primary transition-colors"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={1.8}
                        d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                      />
                    </svg>
                  )}
                  <span>{item.label}</span>
                  {item.children && (
                    <svg
                      className="w-4 h-4"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M19 9l-7 7-7-7"
                      />
                    </svg>
                  )}
                </Link>
                {item.children && shopDropdown && (
                  <div className="absolute top-full left-0 bg-white shadow-lg rounded-lg py-2 min-w-48 border z-50">
                    {item.children.map((child) => (
                      <Link
                        key={child.label}
                        href={child.href}
                        className="block px-4 py-2.5 text-gray-700 hover:bg-red-50 hover:text-primary transition-colors"
                      >
                        {child.label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="flex items-center gap-2 md:gap-3">
            {/* Animated Search Bar */}
            <div className="flex items-center relative">
              <form
                className={`fixed left-4 right-4 top-20 md:absolute md:top-full md:right-0 md:left-auto mt-2 md:mt-6 bg-white p-1.5 md:p-2 rounded-2xl shadow-xl border border-gray-100 overflow-hidden transition-all duration-300 md:origin-top-right z-50 ${searchOpen ? "scale-100 opacity-100 md:w-[320px]" : "scale-95 opacity-0 md:w-[320px] pointer-events-none"}`}
                onSubmit={(e) => {
                  e.preventDefault();
                  if (searchQuery.trim()) {
                    router.push(`/products?search=${encodeURIComponent(searchQuery.trim())}`);
                    setSearchOpen(false);
                  }
                }}
              >
                <div className="relative">
                  <input
                    type="text"
                    placeholder="Type here to search products..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-gray-200 text-xs md:text-sm text-gray-900 placeholder-gray-500 font-medium rounded-xl px-3 md:px-4 py-2.5 md:py-3 pr-20 md:pr-24 border border-transparent focus:border-red-200 focus:bg-white focus:ring-4 focus:ring-red-50 outline-none transition-all shadow-inner"
                  />
                  <button
                    type="submit"
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 bg-primary hover:bg-primary-dark text-white text-[10px] md:text-xs font-bold px-3 py-1.5 md:py-2 rounded-lg transition-colors flex items-center gap-1"
                  >
                    <span>Search</span>
                    <svg
                      className="w-3 h-3 md:w-4 md:h-4 hidden sm:block"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                      />
                    </svg>
                  </button>
                </div>
              </form>
              <button
                onClick={() => {
                  if (searchOpen && searchQuery.trim()) {
                    window.location.href = `/products?search=${encodeURIComponent(searchQuery.trim())}`;
                  } else {
                    setSearchOpen(!searchOpen);
                  }
                }}
                className={`p-2 md:p-2.5 rounded-full transition-all duration-300 ${searchOpen ? "bg-red-50 text-primary shadow-inner" : "text-gray-700 hover:bg-gray-100 hover:scale-105"}`}
                aria-label="Search"
              >
                <svg
                  className="w-5 h-5 md:w-6 md:h-6"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                  />
                </svg>
              </button>
            </div>

            <Link
              href={isClient && !user ? "/login?redirect=/cart" : "/cart"}
              className="relative flex items-center gap-1.5 p-2 hover:bg-gray-100 rounded-xl transition-colors"
            >
              <span className="font-extrabold text-sm text-gray-700 uppercase tracking-wider block">Cart</span>
              <div className="relative">
                <svg
                  className="w-5 h-5 md:w-6 md:h-6 text-gray-700"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 100 4 2 2 0 000-4z"
                  />
                </svg>
                {isClient && cartTotal > 0 && (
                  <span className="absolute -top-2 -right-2 bg-primary text-white text-[10px] md:text-xs w-4 h-4 md:w-5 md:h-5 rounded-full flex items-center justify-center font-bold shadow-sm">
                    {cartTotal > 99 ? "99+" : cartTotal}
                  </span>
                )}
              </div>
            </Link>
            {isClient && user ? (
              <div className="hidden md:flex items-center gap-3">
                <Link
                  href="/user"
                  className="flex items-center gap-2 px-3 py-1.5 hover:bg-primary-dark bg-primary text-white rounded-full transition-all shadow-sm border border-primary-light/30 group"
                  title={`Go to Dashboard`}
                >
                  <div className="w-7 h-7 rounded-full bg-white flex items-center justify-center text-primary overflow-hidden shadow-inner group-hover:scale-105 transition-transform">
                    {user.user_metadata?.avatar_url ||
                    user.user_metadata?.picture ? (
                      <img
                        src={
                          user.user_metadata.avatar_url ||
                          user.user_metadata.picture
                        }
                        alt="User"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <svg
                        className="w-4 h-4"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                        />
                      </svg>
                    )}
                  </div>
                  <span className="text-sm font-bold truncate max-w-[120px] pr-1">
                    Hi, {displayName.split(" ")[0]}
                  </span>
                </Link>
              </div>
            ) : (
              <Link
                href="/login"
                className="hidden md:inline-flex items-center gap-2 border-2 border-primary text-primary px-5 py-2 rounded-lg font-semibold hover:bg-primary hover:text-white transition-all text-sm"
              >
                <svg
                  className="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                  />
                </svg>
                Login
              </Link>
            )}
            <button
              className="lg:hidden p-2 rounded-lg hover:bg-gray-100 transition-colors"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label="Toggle menu"
            >
              <svg
                className="w-6 h-6 text-gray-700"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                {mobileOpen ? (
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                ) : (
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 6h16M4 12h16M4 18h16"
                  />
                )}
              </svg>
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="lg:hidden pb-4 border-t animate-fade-in">
            {navItems.map((item) => (
              <div key={item.label}>
                <Link
                  href={item.href}
                  className="py-3 px-2 text-gray-700 hover:text-primary font-medium border-b border-gray-100 flex items-center gap-2"
                  onClick={() => setMobileOpen(false)}
                >
                  {item.label === "Inquiry" && (
                    <svg
                      className="w-4.5 h-4.5 text-gray-700"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={1.8}
                        d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                      />
                    </svg>
                  )}
                  <span>{item.label}</span>
                </Link>
                {item.children && (
                  <div className="pl-4 bg-gray-50">
                    {item.children.map((child) => (
                      <Link
                        key={child.label}
                        href={child.href}
                        className="block py-2.5 px-2 text-gray-600 hover:text-primary text-sm"
                        onClick={() => setMobileOpen(false)}
                      >
                        {child.label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}
            {isClient && user ? (
              <>
                <Link
                  href="/user"
                  className="flex items-center justify-center gap-2 mt-4 bg-primary text-white px-5 py-2.5 rounded-lg font-semibold shadow-sm"
                  onClick={() => setMobileOpen(false)}
                >
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                    />
                  </svg>
                  My Profile
                </Link>
                <button
                  onClick={() => {
                    setMobileOpen(false);
                    handleLogout();
                  }}
                  className="w-full flex items-center justify-center gap-2 mt-2 border-2 border-gray-200 text-gray-700 hover:bg-gray-50 px-5 py-2.5 rounded-lg font-semibold"
                >
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
                    />
                  </svg>
                  Logout
                </button>
              </>
            ) : (
              <Link
                href="/login"
                className="flex items-center justify-center gap-2 mt-4 border-2 border-primary text-primary px-5 py-2.5 rounded-lg font-semibold hover:bg-primary/5 transition-colors"
                onClick={() => setMobileOpen(false)}
              >
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1"
                  />
                </svg>
                Login
              </Link>
            )}
          </div>
        )}
      </nav>
    </header>
  );
}
