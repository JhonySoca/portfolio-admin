// Comprobación de seguridad para las Server Actions.
// Aunque Supabase ya bloquea los cambios con RLS, cada acción verifica
// primero que quien la llama sea administrador ("defensa en profundidad").
import { createClient } from "@/lib/supabase/server";

export async function requireAdmin() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("No has iniciado sesión.");

  const { data: isAdmin } = await supabase.rpc("is_admin");
  if (!isAdmin) throw new Error("No tienes permisos de administrador.");

  return supabase;
}
