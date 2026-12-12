import Link from "next/link";
import { logout } from "../login/actions";

const links = [
  ["/", "Calendario"],
  ["/reservas", "Reservas"],
  ["/clientes", "Clientes"],
];

export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <nav className="sticky top-0 z-20 border-b border-neutral-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center gap-6 px-6 py-3 text-sm">
          <span className="text-base font-semibold tracking-tight">Arenas de Nono</span>
          {links.map(([href, label]) => (
            <Link key={href} href={href} className="text-neutral-500 transition-colors hover:text-black">
              {label}
            </Link>
          ))}
          <form action={logout} className="ml-auto">
            <button className="text-neutral-500 transition-colors hover:text-black">Salir</button>
          </form>
        </div>
      </nav>
      <main className="mx-auto w-full max-w-6xl px-6 py-8">{children}</main>
    </>
  );
}
