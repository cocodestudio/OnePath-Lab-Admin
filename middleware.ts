import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl
  const token = request.cookies.get('admin_token')?.value

  if (pathname.startsWith('/dashboard')) {
    if (!token || token === 'authenticated_true') { 
      return NextResponse.redirect(new URL('/', request.url))
    }
  }

  if (pathname === '/' && token && token !== 'authenticated_true') {
    return NextResponse.redirect(new URL('/dashboard', request.url))
  }

  return NextResponse.next()
}