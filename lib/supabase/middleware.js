import { createServerClient } from '@supabase/ssr'
import { NextResponse } from 'next/server'

export async function updateSession(request) {
  let supabaseResponse = NextResponse.next({
    request,
  })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => {
            request.cookies.set(name, value)
          })
          supabaseResponse = NextResponse.next({
            request,
          })
          cookiesToSet.forEach(({ name, value, options }) => {
            supabaseResponse.cookies.set(name, value, options)
          })
        },
      },
    }
  )

  // Session'ı refresh et
  const {
    data: { user },
  } = await supabase.auth.getUser()

  // Protected routes: /packages, /orders, /admin
  const isProtectedRoute = request.nextUrl.pathname.startsWith('/packages') || 
                          request.nextUrl.pathname.startsWith('/orders') ||
                          request.nextUrl.pathname.startsWith('/admin')
  
  if (isProtectedRoute) {
    if (!user) {
      const url = request.nextUrl.clone()
      url.pathname = '/login'
      url.searchParams.set('redirectTo', request.nextUrl.pathname)
      return NextResponse.redirect(url)
    }

    // Admin paneli kontrolü
    if (request.nextUrl.pathname.startsWith('/admin')) {
      const { data: profile } = await supabase
        .from('profiles')
        .select('is_admin')
        .eq('id', user.id)
        .single()

      if (!profile || !profile.is_admin) {
        const url = request.nextUrl.clone()
        url.pathname = '/packages'
        return NextResponse.redirect(url)
      }
    }
  }

  return supabaseResponse
}
