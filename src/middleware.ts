import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export async function middleware(request: NextRequest) {
  // PASO TEMPORAL: Dejamos pasar todas las peticiones sin validar sesión en Supabase
  // para poder construir y probar la UI del dashboard sin interrupciones.
  
  return NextResponse.next()
}

// Mantenemos el matcher por defecto para que no afecte archivos estáticos
export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}