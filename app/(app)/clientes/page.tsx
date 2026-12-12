import Link from "next/link";
import { sql } from "@/lib/db";
import { createClient } from "./actions";

export const dynamic = "force-dynamic";

const input = "field w-auto!";

export default async function ClientsPage() {
  const clients = await sql`
    select c.id, c.name, c.phone, c.email, count(b.id) as bookings
    from clients c left join bookings b on b.client_id = c.id
    group by c.id order by c.name`;

  return (
    <div className="max-w-2xl">
      <h1 className="mb-4 text-xl font-semibold">Clientes</h1>
      <form action={createClient} className="mb-6 flex flex-wrap gap-2 text-sm">
        <input name="name" placeholder="Nombre" required className={input} />
        <input name="phone" placeholder="Teléfono" className={input} />
        <input name="email" type="email" placeholder="Email" className={input} />
        <button className="btn">Agregar</button>
      </form>
      <ul className="text-sm">
        {clients.map((c) => (
          <li key={c.id} className="flex gap-3 border-b py-2">
            <Link href={`/clientes/${c.id}`} className="underline">
              {c.name}
            </Link>
            <span className="text-neutral-500">{[c.phone, c.email].filter(Boolean).join(" · ")}</span>
            <span className="ml-auto text-neutral-500">{c.bookings} reservas</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
