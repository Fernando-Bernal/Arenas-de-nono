import Link from "next/link";
import { shortDate } from "@/lib/dates";
import { sql } from "@/lib/db";
import { money, SOURCES } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function BookingsPage() {
  const bookings = await sql`
    select b.id, to_char(b.check_in, 'YYYY-MM-DD') as check_in, to_char(b.check_out, 'YYYY-MM-DD') as check_out,
           b.source, b.status, b.total_amount, b.currency, p.name as property, c.name as client,
           coalesce((select sum(amount) from payments where booking_id = b.id), 0) as paid
    from bookings b
    join properties p on p.id = b.property_id
    join clients c on c.id = b.client_id
    order by b.check_in desc`;

  return (
    <>
      <div className="mb-6 flex items-center">
        <h1 className="text-2xl font-semibold tracking-tight">Reservas</h1>
        <Link href="/reservas/nueva" className="btn ml-auto">
          Nueva reserva
        </Link>
      </div>
      <div className="card overflow-hidden"><table className="w-full text-left text-sm">
        <thead className="border-b bg-neutral-50 text-xs uppercase tracking-wide text-neutral-500">
          <tr>
            <th className="px-4 py-3">Fechas</th>
            <th>Propiedad</th>
            <th>Cliente</th>
            <th>Origen</th>
            <th className="text-right">Total</th>
            <th className="text-right">Saldo</th>
          </tr>
        </thead>
        <tbody>
          {bookings.map((b) => (
            <tr key={b.id} className={`border-b last:border-0 hover:bg-neutral-50 ${b.status === "cancelada" ? "text-neutral-400 line-through" : ""}`}>
              <td className="px-4 py-3">
                <Link href={`/reservas/${b.id}`} className="underline">
                  {shortDate(b.check_in)} → {shortDate(b.check_out)}
                </Link>
              </td>
              <td>{b.property}</td>
              <td>{b.client}</td>
              <td>{SOURCES[b.source]}</td>
              <td className="text-right">{money(b.total_amount, b.currency)}</td>
              <td className="text-right">{money(b.total_amount - b.paid, b.currency)}</td>
            </tr>
          ))}
        </tbody>
      </table></div>
      {bookings.length === 0 && <p className="mt-4 text-neutral-500">Todavía no hay reservas.</p>}
    </>
  );
}
