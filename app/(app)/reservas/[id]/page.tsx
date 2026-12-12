import Link from "next/link";
import { notFound } from "next/navigation";
import { nightsBetween, shortDate } from "@/lib/dates";
import { sql } from "@/lib/db";
import { money, PAYMENT_KINDS, SOURCES } from "@/lib/format";
import { addPayment, cancelBooking, deletePayment } from "../actions";

const input = "field w-auto!";

export default async function BookingPage({ params }: PageProps<"/reservas/[id]">) {
  const id = Number((await params).id);
  const [[b], payments] = await Promise.all([
    sql`select b.*, to_char(b.check_in, 'YYYY-MM-DD') as check_in, to_char(b.check_out, 'YYYY-MM-DD') as check_out,
               p.name as property, c.name as client, c.id as client_id, c.phone
        from bookings b join properties p on p.id = b.property_id join clients c on c.id = b.client_id
        where b.id = ${id}`,
    sql`select id, amount, kind, method, notes, to_char(paid_at, 'YYYY-MM-DD') as paid_at
        from payments where booking_id = ${id} order by paid_at`,
  ]);
  if (!b) notFound();

  const paid = payments.reduce((sum, p) => sum + Number(p.amount), 0);
  const today = new Date().toISOString().slice(0, 10);

  return (
    <div className="max-w-2xl">
      <div className="flex items-center gap-3">
        <h1 className="text-2xl font-semibold tracking-tight">{b.property}</h1>
        {b.status === "cancelada" && <span className="rounded bg-gray-200 px-2 text-sm">Cancelada</span>}
        <Link href={`/reservas/${id}/editar`} className="ml-auto text-sm underline">
          Editar
        </Link>
      </div>
      <p className="mt-1 text-neutral-600">
        {shortDate(b.check_in)} → {shortDate(b.check_out)} · {nightsBetween(b.check_in, b.check_out)} noches ·{" "}
        {SOURCES[b.source]}
        {b.guests ? ` · ${b.guests} huéspedes` : ""}
      </p>
      <p className="mt-1">
        <Link href={`/clientes/${b.client_id}`} className="underline">
          {b.client}
        </Link>
        {b.phone && ` · ${b.phone}`}
      </p>
      {b.notes && <p className="mt-2 text-sm text-neutral-600">{b.notes}</p>}

      <div className="mt-6 card grid grid-cols-3 gap-3 p-5 text-sm">
        <div>
          Total<div className="text-lg font-semibold">{money(b.total_amount, b.currency)}</div>
        </div>
        <div>
          Pagado<div className="text-lg font-semibold">{money(paid, b.currency)}</div>
        </div>
        <div>
          Saldo<div className="text-lg font-semibold">{money(b.total_amount - paid, b.currency)}</div>
        </div>
      </div>

      <h2 className="mb-2 mt-6 font-semibold">Pagos</h2>
      <ul className="text-sm">
        {payments.map((p) => (
          <li key={p.id} className="flex items-center gap-3 border-b py-2">
            <span>{shortDate(p.paid_at)}</span>
            <span>{PAYMENT_KINDS[p.kind as keyof typeof PAYMENT_KINDS]}</span>
            <span className="text-neutral-500">{[p.method, p.notes].filter(Boolean).join(" · ")}</span>
            <span className="ml-auto font-medium">{money(p.amount, b.currency)}</span>
            <form action={deletePayment.bind(null, id, p.id)}>
              <button className="text-red-600 underline">Borrar</button>
            </form>
          </li>
        ))}
      </ul>

      <form action={addPayment.bind(null, id)} className="mt-3 flex flex-wrap gap-2 text-sm">
        <input name="amount" type="number" step="0.01" min={0} placeholder="Monto" required className={`w-28! ${input}`} />
        <input name="paid_at" type="date" defaultValue={today} required className={input} />
        <select name="kind" className={input}>
          {Object.entries(PAYMENT_KINDS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        <input name="method" placeholder="Método (transferencia…)" className={input} />
        <button className="btn">Agregar pago</button>
      </form>

      {b.status === "confirmada" && (
        <form action={cancelBooking.bind(null, id)} className="mt-8">
          <button className="text-sm text-red-600 underline">Cancelar reserva</button>
        </form>
      )}
    </div>
  );
}
