// Cliente de Supabase para el SERVIDOR (Server Components y Server Actions).
// Lee la sesión del usuario desde las cookies, así Supabase sabe que eres tú.
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          } catch {
            // En un Server Component no se pueden escribir cookies:
            // el middleware se encarga de refrescar la sesión.
          }
        },
      },
    }
  );
}
