"use client";

import { useActionState } from "react";
import { login } from "./actions";

export default function LoginPage() {
  const [error, action, pending] = useActionState(login, undefined);

  return (
    <main
      className="relative flex min-h-screen items-center justify-center overflow-hidden p-6"
      style={{ background: "linear-gradient(160deg, #073b46 0%, #0f6b7a 50%, #5fb8bb 100%)" }}
    >
      <div className="pointer-events-none absolute -right-24 -top-32 size-[28rem] rounded-full bg-[radial-gradient(circle,#f8e2ad_0%,#f8e2ad99_35%,transparent_70%)]" />
      <svg className="pointer-events-none absolute inset-x-0 bottom-0 h-32 w-full" viewBox="0 0 1200 120" preserveAspectRatio="none" aria-hidden>
        <path d="M0 60C150 120 300 0 450 50S750 120 900 50 1100 10 1200 60V120H0Z" fill="#f4ead6" fillOpacity=".45" />
        <path d="M0 85C200 30 350 115 600 80S950 30 1200 85V120H0Z" fill="#fbf8f1" />
      </svg>

      <div className="relative w-full max-w-sm rounded-[2rem] border border-white/40 bg-white/85 p-9 shadow-2xl shadow-ocean-deep/30 backdrop-blur-xl">
        <p className="mb-2 text-xs font-medium uppercase tracking-[0.25em] text-ocean">Bienvenido</p>
        <h1 className="font-display text-4xl font-medium tracking-tight">Arenas de Nono</h1>
        <p className="mb-7 mt-2 text-sm text-ink/60">Gestión de alquileres temporales</p>
        <form action={action} className="flex flex-col gap-3">
          <input name="password" type="password" placeholder="Contraseña" autoFocus required className="field" />
          {error && <p className="text-sm text-red-600">{error}</p>}
          <button disabled={pending} className="btn mt-1">
            Entrar
          </button>
        </form>
      </div>
    </main>
  );
}
