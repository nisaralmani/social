import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  // Middleware runs on the edge — auth is handled client-side via AuthContext.
  // This middleware is reserved for future server-side auth checks when
  // Supabase SSR (@supabase/ssr) is integrated.
  return NextResponse.next();
}

export const config = {
  matcher: ['/dashboard/:path*'],
};
