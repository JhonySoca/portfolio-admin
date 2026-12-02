import type { Metadata } from "next";
import LoginForm from "./LoginForm";
import Reveal from "@/components/motion/Reveal";

export const metadata: Metadata = { title: "Iniciar sesión" };

export default function LoginPage() {
  return (
    <main className="flex min-h-dvh items-center justify-center px-4 py-10">
      <Reveal className="w-full max-w-[400px]">
        <div className="rounded-4xl border border-line bg-card p-7 sm:p-9">
          <span className="flex size-12 items-center justify-center rounded-2xl bg-ink text-sm font-bold tracking-tight text-white">
            JS
          </span>
          <h1 className="mt-6 text-[28px] font-semibold leading-tight tracking-[-0.025em]">Bienvenido de nuevo</h1>
          <p className="mt-1.5 text-[15px] text-muted">Inicia sesión para administrar tu portfolio.</p>

          <LoginForm />
        </div>
        <p className="mt-5 text-center text-xs text-faint">JSD Admin · Acceso privado</p>
      </Reveal>
    </main>
  );
}
