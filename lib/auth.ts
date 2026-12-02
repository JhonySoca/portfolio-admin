// Sesión y permisos del administrador.
import { cache } from "react";
import { createClient } from "@/lib/supabase/server";

/**
 * Lee la sesión UNA sola vez por petición.
 * cache() de React guarda el resultado mientras se arma la página: si el layout,
 * la página y una acción la piden, solo se consulta la primera vez.
 * getClaims() verifica la firma del token localmente (sin viajar a Supabase).
 */
export const getSession = cache(async () => {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;

  if (!claims) {
    return { supabase, email: null, isLoggedIn: false, isAdmin: false } as const;
  }

  const { data: isAdmin } = await supabase.rpc("is_admin");
  return {
    supabase,
    email: (claims.email as string | undefined) ?? "",
    isLoggedIn: true,
    isAdmin: Boolean(isAdmin),
  } as const;
});

/**
 * Comprobación de seguridad para las Server Actions.
 * Aunque Supabase ya bloquea los cambios con RLS, cada acción verifica
 * primero que quien la llama sea administrador ("defensa en profundidad").
 */
export async function requireAdmin() {
  const session = await getSession();
  if (!session.isLoggedIn) throw new Error("No has iniciado sesión.");
  if (!session.isAdmin) throw new Error("No tienes permisos de administrador.");
  return session.supabase;
}
