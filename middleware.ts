// El middleware se ejecuta ANTES de cada página: es el "guardia de la puerta".
// Si no has iniciado sesión, te manda a /login.
import { type NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/middleware";

export async function middleware(request: NextRequest) {
  return updateSession(request);
}

export const config = {
  // Se aplica a todas las rutas excepto archivos estáticos, imágenes, íconos y /api/keep-alive
  matcher: [
    "/((?!api/keep-alive|icon|apple-icon|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
