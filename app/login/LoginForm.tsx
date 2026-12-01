"use client";
import { useActionState } from "react";
import { Loader2, LockKeyhole, Mail } from "lucide-react";
import { login, type LoginState } from "./actions";

const initialState: LoginState = {};

export default function LoginForm() {
  // useActionState conecta el formulario con la Server Action y nos da
  // el resultado (error) y si está "pendiente" (cargando)
  const [state, formAction, pending] = useActionState(login, initialState);

  return (
    <form action={formAction} className="mt-8 space-y-4">
      <label className="block">
        <span className="text-sm font-medium text-slate-300">Correo</span>
        <div className="mt-1.5 flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900 px-3 focus-within:border-violet-500 focus-within:ring-2 focus-within:ring-violet-500/30">
          <Mail className="size-4 text-slate-500" />
          <input
            type="email"
            name="email"
            required
            autoComplete="email"
            placeholder="tu@correo.com"
            className="w-full bg-transparent py-2.5 text-slate-100 placeholder-slate-500 outline-none"
          />
        </div>
      </label>

      <label className="block">
        <span className="text-sm font-medium text-slate-300">Contraseña</span>
        <div className="mt-1.5 flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900 px-3 focus-within:border-violet-500 focus-within:ring-2 focus-within:ring-violet-500/30">
          <LockKeyhole className="size-4 text-slate-500" />
          <input
            type="password"
            name="password"
            required
            autoComplete="current-password"
            placeholder="••••••••"
            className="w-full bg-transparent py-2.5 text-slate-100 placeholder-slate-500 outline-none"
          />
        </div>
      </label>

      {state.error && (
        <p role="alert" className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-300">
          {state.error}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="flex w-full items-center justify-center gap-2 rounded-lg bg-violet-600 py-2.5 font-medium text-white transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {pending && <Loader2 className="size-4 animate-spin" />}
        {pending ? "Ingresando..." : "Iniciar sesión"}
      </button>
    </form>
  );
}
