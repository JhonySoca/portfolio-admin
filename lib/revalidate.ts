// Después de guardar cambios: refresca el panel y avisa al portfolio.
import { revalidatePath } from "next/cache";
import { PORTFOLIO_URL } from "./sections";

export async function refreshAfterChange() {
  // 1. El panel vuelve a leer los datos en todas sus páginas
  revalidatePath("/", "layout");

  // 2. Aviso al portfolio para que se actualice al instante.
  //    Se activa en la Fase 5 (cuando exista REVALIDATE_SECRET y la ruta /api/revalidate).
  //    Mientras tanto, el portfolio se actualiza solo en menos de 60 segundos.
  const secret = process.env.REVALIDATE_SECRET;
  if (!secret) return;

  try {
    await fetch(`${PORTFOLIO_URL}/api/revalidate`, {
      method: "POST",
      headers: { Authorization: `Bearer ${secret}` },
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
    });
  } catch {
    // Si falla, no pasa nada grave: el portfolio igual se actualiza en <60 s
  }
}
