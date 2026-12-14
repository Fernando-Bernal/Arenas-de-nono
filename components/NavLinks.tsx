"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  ["/", "Calendario"],
  ["/reservas", "Reservas"],
  ["/clientes", "Clientes"],
  ["/gastos", "Gastos"],
];

export default function NavLinks() {
  const pathname = usePathname();

  return (
    <div className="order-last flex w-full gap-1 overflow-x-auto sm:order-none sm:w-auto">
      {links.map(([href, label]) => {
        const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={`whitespace-nowrap rounded-full px-4 py-1.5 text-sm transition-colors ${
              active
                ? "bg-blue-50 font-bold text-blue-700"
                : "font-medium text-ink/60 hover:bg-foam hover:text-ink"
            }`}
          >
            {label}
          </Link>
        );
      })}
    </div>
  );
}
