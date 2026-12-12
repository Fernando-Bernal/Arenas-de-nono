"use client";

import { useActionState } from "react";
import { login } from "./actions";

export default function LoginPage() {
  const [error, action, pending] = useActionState(login, undefined);

  return (
    <main className="m-auto w-full max-w-xs p-6">
      <h1 className="mb-6 text-xl font-semibold">Arenas de Nono</h1>
      <form action={action} className="flex flex-col gap-3">
        <input
          name="password"
          type="password"
          placeholder="Contraseña"
          autoFocus
          required
          className="rounded border px-3 py-2"
        />
        {error && <p className="text-sm text-red-600">{error}</p>}
        <button disabled={pending} className="rounded bg-black px-3 py-2 text-white disabled:opacity-50">
          Entrar
        </button>
      </form>
    </main>
  );
}
