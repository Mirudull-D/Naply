import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => request.cookies.set(name, value))
          supabaseResponse = NextResponse.next({
            request,
          })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  // IMPORTANT: Avoid writing any logic between createServerClient and
  // supabase.auth.getUser(). A simple mistake could make it very hard to debug
  // issues with cross-site request forgery (CSRF) and others.
  const {
    data: { user },
  } = await supabase.auth.getUser()

  // Define your protected routes here
  const isProtectedRoute = 
    request.nextUrl.pathname.startsWith('/user') || 
    request.nextUrl.pathname.startsWith('/admin') ||
    request.nextUrl.pathname === '/cart/checkout'

  if (!user && isProtectedRoute) {
    // If no user, redirect to login page with the return url
    const url = request.nextUrl.clone()
    url.pathname = '/login'
    url.searchParams.set('redirect', request.nextUrl.pathname)
    return NextResponse.redirect(url)
  }

  // Strict Admin Protection
  if (user && request.nextUrl.pathname.startsWith('/admin')) {
    // Only allow admin@gmail.com to access the admin panel
    if (user.email !== 'admin@gmail.com') {
      const url = request.nextUrl.clone()
      url.pathname = '/' // Redirect normal users to home page
      return NextResponse.redirect(url)
    }
  }

  // Prevent logged-in users from accessing the login page
  if (user && request.nextUrl.pathname.startsWith('/login')) {
    const url = request.nextUrl.clone()
    url.pathname = '/'
    return NextResponse.redirect(url)
  }

  // Role-based access control for admin routes
  if (user && request.nextUrl.pathname.startsWith('/admin')) {
    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single()

    if (profile?.role !== 'ADMIN') {
      // User is logged in but not an admin, redirect to home
      const url = request.nextUrl.clone()
      url.pathname = '/'
      return NextResponse.redirect(url)
    }
  }

  return supabaseResponse
}
