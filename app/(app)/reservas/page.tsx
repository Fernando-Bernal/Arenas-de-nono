import Link from "next/link";
import { redirect } from "next/navigation";
import PageHeader from "@/components/PageHeader";
import { addDays, daysInMonth, shortDate } from "@/lib/dates";
import { sql } from "@/lib/db";
import { money, SOURCES } from "@/lib/format";

export const dynamic = "force-dynamic";

const PERIODS = { proximas: "Próximas y en curso", pasadas: "Pasadas", todas: "Todas" };
const PAGE_SIZES = [15, 30, 50];

export default async function BookingsPage({ searchParams }: PageProps<"/reservas">) {
  const sp = await searchParams;
  const param = (key: string) => (typeof sp[key] === "string" ? (sp[key] as string) : "");

  const property = Number(param("propiedad")) || null;
  const month = /^\d{4}-\d{2}$/.test(param("mes")) ? param("mes") : null;
  const period = param("periodo") in PERIODS ? param("periodo") : "proximas";
  const onlyPending = param("pendiente") === "1";
  const pageSize = PAGE_SIZES.includes(Number(param("por"))) ? Number(param("por")) : PAGE_SIZES[0];
  const page = Math.max(1, Math.floor(Number(param("page"))) || 1);
  const pageHref = (n: number) => {
    const q = new URLSearchParams();
    for (const key of ["propiedad", "periodo", "mes", "pendiente", "por"]) if (param(key)) q.set(key, param(key));
    if (n > 1) q.set("page", String(n));
    return `/reservas${q.size ? `?${q}` : ""}`;
  };
  const today = new Date().toISOString().slice(0, 10);
  const monthStart = month && `${month}-01`;
  const monthEnd = month && addDays(`${month}-01`, daysInMonth(month));

  const properties = await sql`select id, name from properties order by id`;
  // El mes elegido tiene prioridad sobre el período.
  const bookings = await sql`
    select *, count(*) over () as total from (
      select b.id, to_char(b.check_in, 'YYYY-MM-DD') as check_in, to_char(b.check_out, 'YYYY-MM-DD') as check_out,
             b.source, b.status, b.total_amount, b.currency, p.name as property, p.color,
             coalesce(c.name, c.email, c.phone, c.dni, 'Sin nombre') as client,
             coalesce((select sum(amount) from payments where booking_id = b.id), 0) as paid
      from bookings b
      join properties p on p.id = b.property_id
      left join clients c on c.id = b.client_id
      where (${property}::int is null or b.property_id = ${property}::int)
        and (${monthStart}::date is null or (b.check_in < ${monthEnd}::date and b.check_out > ${monthStart}::date))
        and (${monthStart}::date is not null or ${period} = 'todas'
             or (${period} = 'proximas' and b.check_out >= ${today}::date)
             or (${period} = 'pasadas' and b.check_out < ${today}::date))
    ) x
    where (not ${onlyPending}::bool or (x.status = 'confirmada' and x.total_amount > x.paid))
    order by (case when ${period} = 'proximas' and ${monthStart}::date is null then x.check_in end) asc nulls last,
             x.check_in desc
    limit ${pageSize} offset ${(page - 1) * pageSize}`;
  const total = Number(bookings[0]?.total ?? 0);
  const pages = Math.max(1, Math.ceil(total / pageSize));
  // Una página fuera de rango (por ejemplo tras cambiar un filtro) vuelve a la primera.
  if (page > pages) redirect(pageHref(1));
  const filtered = property || month || onlyPending || period !== "proximas";

  return (
    <>
      <PageHeader eyebrow="Historial" title="Reservas" subtitle={`${total} ${total === 1 ? "reserva" : "reservas"}`}>
        <Link href="/reservas/nueva" className="btn-light">
          + Nueva reserva
        </Link>
      </PageHeader>

      <form className="card mb-6 flex flex-wrap items-end gap-4 p-5 text-sm [&_label]:grid [&_label]:gap-1.5 [&_label]:font-medium [&_label]:text-ink/70">
        <label>
          Propiedad
          <select name="propiedad" defaultValue={property ?? ""} className="field w-auto!">
            <option value="">Todas</option>
            {properties.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Período
          <select name="periodo" defaultValue={period} className="field w-auto!">
            {Object.entries(PERIODS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <label>
          Mes (opcional)
          <input type="month" name="mes" defaultValue={month ?? ""} className="field w-auto!" />
        </label>
        <label>
          Por página
          <select name="por" defaultValue={pageSize} className="field w-auto!">
            {PAGE_SIZES.map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </label>
        <label className="flex! items-center gap-2 pb-2.5">
          <input type="checkbox" name="pendiente" value="1" defaultChecked={onlyPending} className="size-4 accent-ocean" />
          Con saldo pendiente
        </label>
        <div className="ml-auto flex items-center gap-3">
          {filtered && (
            <Link href="/reservas" className="text-ink/50 hover:text-ink hover:underline">
              Limpiar
            </Link>
          )}
          <button className="btn">Filtrar</button>
        </div>
      </form>

      <div className="card overflow-x-auto">
        <table className="w-full min-w-[44rem] text-left text-sm">
          <thead className="bg-sand/40 text-xs uppercase tracking-wider text-ink/50">
            <tr>
              <th className="px-6 py-4 font-medium">Fechas</th>
              <th className="font-medium">Propiedad</th>
              <th className="font-medium">Cliente</th>
              <th className="font-medium">Origen</th>
              <th className="text-right font-medium">Total</th>
              <th className="px-6 text-right font-medium">Saldo</th>
            </tr>
          </thead>
          <tbody>
            {bookings.map((b) => {
              const balance = b.total_amount - b.paid;
              return (
                <tr
                  key={b.id}
                  className={`border-t border-sand-deep/30 transition-colors hover:bg-foam/50 ${
                    b.status === "cancelada" ? "text-ink/35 line-through" : ""
                  }`}
                >
                  <td className="px-6 py-4 font-medium">
                    <Link href={`/reservas/${b.id}`} className="hover:text-ocean">
                      {shortDate(b.check_in)} → {shortDate(b.check_out)}
                    </Link>
                  </td>
                  <td>
                    <span className="mr-2 inline-block size-2.5 rounded-full" style={{ background: b.color }} />
                    {b.property}
                  </td>
                  <td>{b.client}</td>
                  <td>
                    <span className="rounded-full bg-sand/60 px-2.5 py-1 text-xs">{SOURCES[b.source]}</span>
                  </td>
                  <td className="text-right">{money(b.total_amount, b.currency)}</td>
                  <td className="px-6 text-right">
                    {balance > 0 ? (
                      <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-700">
                        {money(balance, b.currency)}
                      </span>
                    ) : (
                      <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">
                        Pagado
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {bookings.length === 0 && <p className="p-8 text-center text-ink/50">No hay reservas con estos filtros.</p>}
      </div>

      {total > 0 && (
        <div className="mt-5 flex items-center justify-between text-sm text-ink/60">
          <span>
            Mostrando {(page - 1) * pageSize + 1}–{(page - 1) * pageSize + bookings.length} de {total}
          </span>
          <div className="flex items-center gap-3">
            {page > 1 && (
              <Link href={pageHref(page - 1)} className="btn-light">
                ← Anterior
              </Link>
            )}
            <span>
              Página {page} de {pages}
            </span>
            {page < pages && (
              <Link href={pageHref(page + 1)} className="btn-light">
                Siguiente →
              </Link>
            )}
          </div>
        </div>
      )}
    </>
  );
}
