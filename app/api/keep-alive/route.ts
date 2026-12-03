// ═══════════════════════════════════════════════════════════════════
//  GET /api/keep-alive
//  Supabase (plan gratis) pausa el proyecto tras 7 días sin actividad.
//  Vercel llama aquí una vez al día (ver "crons" en vercel.json) y hacemos
//  una lectura mínima para que la base de datos cuente como "activa".
//  Solo lee datos que ya son públicos, así que no expone nada.
// ═══════════════════════════════════════════════════════════════════
import { createClient } from "@supabase/supabase-js";

export const dynamic = "force-dynamic"; // nunca guardar en caché: debe consultar de verdad

export async function GET() {
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    { auth: { persistSession: false } },
  );

  const { error } = await supabase.from("profile").select("id").limit(1);

  if (error) {
    return Response.json({ ok: false }, { status: 500 });
  }
  return Response.json({ ok: true, at: new Date().toISOString() });
}
