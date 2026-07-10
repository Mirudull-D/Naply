'use client';

import { useState } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase/client';

export default function LoginPage() {
  console.log('LoginPage loaded - cache bust');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  
  const [email, setEmail] = useState('');

  const handleGoogleLogin = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const params = new URLSearchParams(window.location.search);
      const nextPath = params.get('redirect') || params.get('next') || '/cart';
      
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(nextPath)}`,
        },
      });
      if (error) throw error;
    } catch (err: any) {
      setError(err.message || 'An error occurred during login');
      setIsLoading(false);
    }
  };

  const handleMagicLinkLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      setError('Please enter your email address');
      return;
    }
    
    try {
      setIsLoading(true);
      setError(null);
      setSuccess(null);
      
      const params = new URLSearchParams(window.location.search);
      const nextPath = params.get('redirect') || params.get('next') || '/cart';

      const { error } = await supabase.auth.signInWithOtp({
        email,
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(nextPath)}`,
        },
      });
      if (error) throw error;
      setSuccess("Magic link sent! Please check your email inbox to sign in.");
    } catch (err: any) {
      setError(err.message || 'An error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-[70vh] flex items-center justify-center py-12 px-4 bg-gray-50/50">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-2xl border border-gray-200 p-8 shadow-sm transition-all duration-300 hover:shadow-md">
          <div className="text-center mb-8">
            {/* Logo Section */}
            <div className="flex flex-col items-center justify-center mb-6 gap-1">
              <img src="/logo.svg" alt="Palani Bed House Logo" className="h-16 w-auto object-contain -mb-2" />
              <div className="flex flex-col items-center justify-center">
                <span className="font-playfair text-4xl font-black text-[#da2128] leading-none tracking-tight">
                  Palani
                </span>
                <span className="text-xs font-bold text-gray-500 tracking-[0.25em] uppercase leading-none mt-2">
                  Bed House
                </span>
              </div>
            </div>
            <h1 className="text-2xl font-black text-gray-900 tracking-tight">Welcome to Palani Bed House</h1>
            <p className="text-gray-500 text-xs font-semibold uppercase tracking-wider mt-2">
              Sign in with Google or Magic Link
            </p>
          </div>

          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-100 text-red-650 rounded-xl text-xs font-bold leading-relaxed">
              ⚠️ {error}
            </div>
          )}
          {success && (
            <div className="mb-4 p-3 bg-green-50 border border-green-150 text-green-700 rounded-xl text-xs font-bold leading-relaxed">
              ✨ {success}
            </div>
          )}

          <div className="space-y-5">
            <button
              onClick={handleGoogleLogin}
              type="button"
              disabled={isLoading}
              className="w-full flex items-center justify-center gap-3 bg-white border border-gray-300 hover:bg-gray-50 hover:border-gray-400 text-gray-800 font-extrabold text-sm py-3 px-6 rounded-xl transition-all duration-200 disabled:opacity-50 shadow-sm"
            >
              <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24">
                <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
              </svg>
              {isLoading ? 'Connecting...' : 'Continue with Google'}
            </button>
            
            <div className="relative flex py-1 items-center">
              <div className="flex-grow border-t border-gray-200"></div>
              <span className="flex-shrink-0 mx-4 text-gray-400 text-xs font-bold uppercase tracking-widest">or</span>
              <div className="flex-grow border-t border-gray-200"></div>
            </div>

            <form onSubmit={handleMagicLinkLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">Email Address</label>
                <input 
                  type="email" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500 transition-all text-sm font-medium"
                  placeholder="name@gmail.com"
                  required
                />
              </div>
              
              <button 
                type="submit"
                disabled={isLoading}
                className="w-full bg-red-600 hover:bg-red-700 active:scale-[0.98] text-white font-extrabold text-sm py-3 px-6 rounded-xl transition-all duration-200 disabled:opacity-50 shadow-md shadow-red-600/10 flex items-center justify-center gap-2"
              >
                {isLoading ? 'Sending Link...' : 'Send Magic Link ✨'}
              </button>
            </form>
          </div>
          
          <div className="mt-8 pt-6 border-t border-gray-200 text-center">
            <Link href="/" className="text-xs font-bold text-slate-500 hover:text-slate-800 tracking-wider uppercase transition-colors">
              ← Back to Home
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
