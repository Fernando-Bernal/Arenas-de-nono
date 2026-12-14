import Link from "next/link";
import { notFound } from "next/navigation";
import PageHeader from "@/components/PageHeader";
import { nightsBetween, shortDate } from "@/lib/dates";
import { sql } from "@/lib/db";
import { money, PAYMENT_KINDS, SOURCES } from "@/lib/format";
import { addPayment, cancelBooking, deletePayment } from "../actions";

const input = "field w-auto!";

export default async function BookingPage({ params }: PageProps<"/reservas/[id]">) {
  const id = Number((await params).id);
  const [[b], payments] = await Promise.all([
    sql`select b.*, to_char(b.check_in, 'YYYY-MM-DD') as check_in, to_char(b.check_out, 'YYYY-MM-DD') as check_out,
               p.name as property, coalesce(c.name, c.email, c.phone, c.dni, 'Sin nombre') as client,
               c.id as client_id, c.dni, c.email, c.phone, c.patente
        from bookings b join properties p on p.id = b.property_id left join clients c on c.id = b.client_id
        where b.id = ${id}`,
    sql`select id, amount, kind, method, notes, to_char(paid_at, 'YYYY-MM-DD') as paid_at
        from payments where booking_id = ${id} order by paid_at`,
  ]);
  if (!b) notFound();

  const paid = payments.reduce((sum, p) => sum + Number(p.amount), 0);
  const today = new Date().toISOString().slice(0, 10);
  const stats = [
    ["Total", money(b.total_amount, b.currency), "bg-foam"],
    ["Pagado", money(paid, b.currency), "bg-emerald-50"],
    ["Saldo", money(b.total_amount - paid, b.currency), "bg-sand/60"],
  ];

  return (
    <>
      <PageHeader
        eyebrow="Reserva"
        title={b.property}
        subtitle={`${shortDate(b.check_in)} → ${shortDate(b.check_out)} · ${nightsBetween(b.check_in, b.check_out)} noches · ${SOURCES[b.source]}${b.guests ? ` · ${b.guests} huéspedes` : ""}`}
      >
        {b.status === "cancelada" && <span className="rounded-full bg-white/20 px-4 py-1.5 text-sm">Cancelada</span>}
        <Link href={`/reservas/${id}/editar`} className="btn-light">
          Editar
        </Link>
      </PageHeader>

      <div className="grid max-w-3xl gap-6">
        <div className="card flex flex-wrap items-center gap-x-4 gap-y-1 p-5 text-sm">
          {b.client_id ? (
            <Link href={`/clientes/${b.client_id}`} className="font-semibold text-ocean hover:underline">
              {b.client}
            </Link>
          ) : (
            <span className="font-semibold text-ink/50">Sin cliente</span>
          )}
          {[b.dni && `DNI ${b.dni}`, b.phone, b.email, b.patente && `Patente ${b.patente}`]
            .filter(Boolean)
            .map((detail) => (
              <span key={detail} className="text-ink/60">
                {detail}
              </span>
            ))}
          {b.notes && <span className="basis-full text-ink/60">{b.notes}</span>}
        </div>

        <div className="grid grid-cols-3 gap-2 sm:gap-4">
          {stats.map(([label, value, bg]) => (
            <div key={label} className={`min-w-0 rounded-2xl p-3 sm:p-5 ${bg}`}>
              <div className="text-[10px] font-medium uppercase tracking-wider text-ink/50 sm:text-xs">{label}</div>
              <div className="mt-1 font-display text-base sm:text-2xl">{value}</div>
            </div>
          ))}
        </div>

        <div className="card p-6">
          <h2 className="mb-3 font-display text-xl">Pagos</h2>
          <ul className="text-sm">
            {payments.map((p) => (
              <li key={p.id} className="flex items-center gap-3 border-b border-sand-deep/30 py-3 last:border-0">
                <span className="w-16 text-ink/60">{shortDate(p.paid_at)}</span>
                <span className="rounded-full bg-sand/60 px-2.5 py-1 text-xs">
                  {PAYMENT_KINDS[p.kind as keyof typeof PAYMENT_KINDS]}
                </span>
                <span className="text-ink/50">{[p.method, p.notes].filter(Boolean).join(" · ")}</span>
                <span className="ml-auto font-semibold">{money(p.amount, b.currency)}</span>
                <form action={deletePayment.bind(null, id, p.id)}>
                  <button className="text-xs text-red-600/80 hover:text-red-700 hover:underline">Borrar</button>
                </form>
              </li>
            ))}
            {payments.length === 0 && <li className="py-3 text-ink/50">Todavía no hay pagos.</li>}
          </ul>

          <form action={addPayment.bind(null, id)} className="mt-4 flex flex-wrap gap-2 rounded-2xl bg-paper p-4">
            <input name="amount" type="number" step="0.01" min={0} placeholder="Monto" required className="field w-32!" />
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
        </div>

        {b.status === "confirmada" && (
          <form action={cancelBooking.bind(null, id)}>
            <button className="rounded-full border border-red-200 px-5 py-2 text-sm font-medium text-red-600 transition hover:bg-red-50">
              Cancelar reserva
            </button>
          </form>
        )}
      </div>
    </>
  );
}
