import Link from "next/link";
import PageHeader from "@/components/PageHeader";
import { sql } from "@/lib/db";
import { createClient } from "./actions";

export const dynamic = "force-dynamic";

const input = "field sm:w-auto! sm:flex-1";

export default async function ClientsPage() {
  const clients = await sql`
    select c.id, coalesce(c.name, c.email, c.phone, c.dni, 'Sin nombre') as name, c.dni, c.phone, c.email, c.patente,
           count(b.id) as bookings
    from clients c left join bookings b on b.client_id = c.id
    group by c.id order by c.name`;

  return (
    <>
      <PageHeader eyebrow="Huéspedes" title="Clientes" subtitle={`${clients.length} registrados`} />

      <div className="grid max-w-3xl gap-6">
        <form action={createClient} className="card grid gap-2 p-5 sm:flex sm:flex-wrap">
          <input name="name" placeholder="Nombre" className={input} />
          <input name="dni" placeholder="DNI" className={input} />
          <input name="email" type="email" placeholder="Email" className={input} />
          <input name="phone" placeholder="Teléfono" className={input} />
          <input name="patente" placeholder="Patente" className={input} />
          <button className="btn">Agregar</button>
        </form>

        <ul className="card divide-y divide-sand-deep/30 overflow-hidden text-sm">
          {clients.map((c) => (
            <li key={c.id}>
              <Link href={`/clientes/${c.id}`} className="flex items-center gap-4 px-6 py-4 transition-colors hover:bg-foam/50">
                <span className="flex size-10 items-center justify-center rounded-full bg-sand text-sm font-semibold text-ocean-dark">
                  {c.name.split(" ").map((w: string) => w[0]).slice(0, 2).join("").toUpperCase()}
                </span>
                <span className="min-w-0 break-words">
                  <span className="block font-semibold">{c.name}</span>
                  <span className="text-ink/50">
                    {[c.dni && `DNI ${c.dni}`, c.phone, c.email, c.patente && `Patente ${c.patente}`]
                      .filter(Boolean)
                      .join(" · ")}
                  </span>
                </span>
                <span className="ml-auto shrink-0 whitespace-nowrap rounded-full bg-foam px-3 py-1 text-xs text-ocean-dark">
                  {c.bookings} {Number(c.bookings) === 1 ? "reserva" : "reservas"}
                </span>
              </Link>
            </li>
          ))}
          {clients.length === 0 && <li className="p-8 text-center text-ink/50">Todavía no hay clientes.</li>}
        </ul>
      </div>
    </>
  );
}
