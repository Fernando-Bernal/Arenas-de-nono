import Link from "next/link";
import { notFound } from "next/navigation";
import PageHeader from "@/components/PageHeader";
import { shortDate } from "@/lib/dates";
import { sql } from "@/lib/db";
import { money } from "@/lib/format";

export default async function ClientPage({ params }: PageProps<"/clientes/[id]">) {
  const id = Number((await params).id);
  const [[client], bookings] = await Promise.all([
    sql`select coalesce(name, email, phone, dni, 'Sin nombre') as name, dni, email, phone, patente, notes
        from clients where id = ${id}`,
    sql`select b.id, to_char(b.check_in, 'YYYY-MM-DD') as check_in, to_char(b.check_out, 'YYYY-MM-DD') as check_out,
               b.status, b.total_amount, b.currency, p.name as property, p.color,
               coalesce((select sum(amount) from payments where booking_id = b.id), 0) as paid
        from bookings b join properties p on p.id = b.property_id
        where b.client_id = ${id} order by b.check_in desc`,
  ]);
  if (!client) notFound();

  return (
    <>
      <PageHeader
        eyebrow="Cliente"
        title={client.name}
        subtitle={
          [client.dni && `DNI ${client.dni}`, client.phone, client.email, client.patente && `Patente ${client.patente}`]
            .filter(Boolean)
            .join(" · ") || undefined
        }
      />

      <div className="grid max-w-3xl gap-6">
        {client.notes && <p className="card p-5 text-sm text-ink/70">{client.notes}</p>}
        <div className="card p-6">
          <h2 className="mb-3 font-display text-xl">Reservas</h2>
          <ul className="text-sm">
            {bookings.map((b) => (
              <li
                key={b.id}
                className={`flex items-center gap-3 border-b border-sand-deep/30 py-3 last:border-0 ${
                  b.status === "cancelada" ? "text-ink/35 line-through" : ""
                }`}
              >
                <span className="size-2.5 rounded-full" style={{ background: b.color }} />
                <Link href={`/reservas/${b.id}`} className="font-medium hover:text-ocean">
                  {shortDate(b.check_in)} → {shortDate(b.check_out)}
                </Link>
                <span className="text-ink/60">{b.property}</span>
                <span className="ml-auto">
                  {money(b.paid, b.currency)} de {money(b.total_amount, b.currency)}
                </span>
              </li>
            ))}
            {bookings.length === 0 && <li className="py-3 text-ink/50">Sin reservas.</li>}
          </ul>
        </div>
      </div>
    </>
  );
}
