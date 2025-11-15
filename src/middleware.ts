import { withAuth } from 'next-auth/middleware'
import { NextResponse } from 'next/server'

export default withAuth(
  function middleware(req) {
    const token = req.nextauth.token
    const path = req.nextUrl.pathname

    // Admin routes
    if (path.startsWith('/admin') && token?.role !== 'ADMIN') {
      return NextResponse.redirect(new URL('/unauthorized', req.url))
    }

    // Teacher routes
    if (path.startsWith('/teacher') && token?.role !== 'TEACHER') {
      return NextResponse.redirect(new URL('/unauthorized', req.url))
    }

    // Student routes
    if (path.startsWith('/student') && token?.role !== 'STUDENT') {
      return NextResponse.redirect(new URL('/unauthorized', req.url))
    }

    // Teacher verification check - EXCLUDE pending-approval and apply routes
    if (
      path.startsWith('/teacher') && 
      !token?.verified && 
      path !== '/teacher/pending-approval' && 
      path !== '/teacher/apply'
    ) {
      return NextResponse.redirect(new URL('/teacher/pending-approval', req.url))
    }

    return NextResponse.next()
  },
  {
    callbacks: {
      authorized: ({ token }) => !!token,
    },
  }
)

export const config = {
  matcher: ['/admin/:path*', '/teacher/:path*', '/student/:path*'],
}