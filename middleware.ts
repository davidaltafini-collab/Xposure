import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  // Protejăm rutele de admin
  if (request.nextUrl.pathname.startsWith('/admin')) {
    
    // 1. Lăsăm accesul liber la pagina de login ca să nu intrăm în buclă
    if (request.nextUrl.pathname === '/admin/login') {
      return NextResponse.next();
    }
    
    // 2. Verificăm dacă există cookie-ul simplu setat de noi ('admin_session')
    // OBS: Nu mai verificăm token-ul complicat aici, doar existența sesiunii
    const hasSession = request.cookies.has('admin_session');
    
    // 3. Dacă nu are cookie, îl trimitem la login
    if (!hasSession) {
      return NextResponse.redirect(new URL('/admin/login', request.url));
    }
  }
  
  return NextResponse.next();
}

export const config = {
  matcher: '/admin/:path*',
};