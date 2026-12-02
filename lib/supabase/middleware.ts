// Lógica del middleware: refresca la sesión y protege las rutas del panel.
import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  // getClaims() verifica la firma del token de sesión AQUÍ MISMO, con las claves públicas
  // de Supabase (se descargan una vez y se guardan). Es seguro y evita un viaje de red
  // en cada página, que con getUser() se hacía siempre.
  const { data } = await supabase.auth.getClaims();
  const user = data?.claims;

  const isLoginPage = request.nextUrl.pathname.startsWith("/login");

  // Sin sesión → al login
  if (!user && !isLoginPage) {
    return redirectTo(request, "/login", response);
  }

  // Con sesión intentando ver el login → al dashboard
  if (user && isLoginPage) {
    return redirectTo(request, "/", response);
  }

  return response;
}

// Redirige conservando las cookies de sesión que Supabase haya actualizado
function redirectTo(request: NextRequest, path: string, from: NextResponse) {
  const url = request.nextUrl.clone();
  url.pathname = path;
  url.search = "";
  const redirect = NextResponse.redirect(url);
  from.cookies.getAll().forEach((cookie) => redirect.cookies.set(cookie));
  return redirect;
}
