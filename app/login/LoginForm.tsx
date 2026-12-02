"use client";
import { useActionState } from "react";
import { Loader2 } from "lucide-react";
import { login, type LoginState } from "./actions";
import { btnPrimary } from "@/lib/ui";

const initialState: LoginState = {};

const input =
  "mt-2 w-full rounded-xl border border-transparent bg-field px-3.5 py-3 text-[15px] text-ink placeholder:text-faint outline-none transition focus:border-accent/40 focus:bg-card focus:ring-4 focus:ring-accent/10";

export default function LoginForm() {
  // useActionState conecta el formulario con la Server Action y nos da
  // el resultado (error) y si está "pendiente" (cargando)
  const [state, formAction, pending] = useActionState(login, initialState);

  return (
    <form action={formAction} className="mt-8 space-y-5">
      <label className="block">
        <span className="text-sm font-medium">Correo</span>
        <input type="email" name="email" required autoComplete="email" placeholder="tu@correo.com" className={input} />
      </label>

      <label className="block">
        <span className="text-sm font-medium">Contraseña</span>
        <input type="password" name="password" required autoComplete="current-password" placeholder="••••••••" className={input} />
      </label>

      {state.error && (
        <p role="alert" className="rounded-2xl bg-rose px-4 py-3 text-sm text-rose-ink">
          {state.error}
        </p>
      )}

      <button type="submit" disabled={pending} className={`${btnPrimary} mt-2 h-12 w-full`}>
        {pending && <Loader2 className="size-4 animate-spin" />}
        {pending ? "Ingresando..." : "Iniciar sesión"}
      </button>
    </form>
  );
}
