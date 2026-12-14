import NavLinks from "@/components/NavLinks";
import { logout } from "../login/actions";

export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <nav className="sticky top-3 z-30 mx-auto mt-3 flex w-[calc(100%-2rem)] max-w-6xl flex-wrap items-center gap-x-6 gap-y-1 rounded-3xl border border-sand-deep/40 bg-white/85 px-4 py-2 shadow-lg sm:flex-nowrap sm:rounded-full sm:px-5 shadow-ocean-deep/5 backdrop-blur">
        <span className="flex items-center gap-2.5 whitespace-nowrap font-display text-lg font-medium">
          <svg viewBox="0 0 24 24" className="size-8 rounded-full bg-ocean p-1.5 text-white" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M2 9c2.5-2 4.5-2 7 0s4.5 2 7 0 4-1.5 6 0M2 15c2.5-2 4.5-2 7 0s4.5 2 7 0 4-1.5 6 0" />
          </svg>
          Arenas de Nono
        </span>
        <NavLinks />
        <form action={logout} className="ml-auto sm:order-last">
          <button className="text-sm text-ink/50 transition-colors hover:text-ink">Salir</button>
        </form>
      </nav>
      <main className="mx-auto w-full max-w-6xl px-4 py-6">{children}</main>
    </>
  );
}
