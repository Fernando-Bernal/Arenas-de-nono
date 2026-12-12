import { logout } from "./login/actions";

export default function Home() {
  return (
    <main className="p-6">
      <h1 className="text-xl font-semibold">Calendario</h1>
      <form action={logout}>
        <button className="mt-4 text-sm underline">Salir</button>
      </form>
    </main>
  );
}
