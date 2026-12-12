import Link from "next/link";
import { notFound } from "next/navigation";
import { shortDate } from "@/lib/dates";
import { sql } from "@/lib/db";
import { money } from "@/lib/format";

export default async function ClientPage({ params }: PageProps<"/clientes/[id]">) {
  const id = Number((await params).id);
  const [[client], bookings] = await Promise.all([
    sql`select name, phone, email, notes from clients where id = ${id}`,
    sql`select b.id, to_char(b.check_in, 'YYYY-MM-DD') as check_in, to_char(b.check_out, 'YYYY-MM-DD') as check_out,
               b.status, b.total_amount, b.currency, p.name as property,
               coalesce((select sum(amount) from payments where booking_id = b.id), 0) as paid
        from bookings b join properties p on p.id = b.property_id
        where b.client_id = ${id} order by b.check_in desc`,
  ]);
  if (!client) notFound();

  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-semibold tracking-tight">{client.name}</h1>
      <p className="mt-1 text-neutral-600">{[client.phone, client.email].filter(Boolean).join(" · ")}</p>
      {client.notes && <p className="mt-1 text-sm text-neutral-600">{client.notes}</p>}

      <h2 className="mb-2 mt-6 font-semibold">Reservas</h2>
      <ul className="text-sm">
        {bookings.map((b) => (
          <li key={b.id} className={`flex gap-3 border-b py-2 ${b.status === "cancelada" ? "text-neutral-400 line-through" : ""}`}>
            <Link href={`/reservas/${b.id}`} className="underline">
              {shortDate(b.check_in)} → {shortDate(b.check_out)}
            </Link>
            <span>{b.property}</span>
            <span className="ml-auto">
              {money(b.paid, b.currency)} de {money(b.total_amount, b.currency)}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
