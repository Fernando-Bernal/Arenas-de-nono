import Link from "next/link";
import ExpenseForm from "@/components/ExpenseForm";
import PageHeader from "@/components/PageHeader";
import { addDays, currentMonth, daysInMonth, shortDate } from "@/lib/dates";
import { sql } from "@/lib/db";
import { money } from "@/lib/format";
import { addExpense, deleteExpense } from "./actions";

export const dynamic = "force-dynamic";

const label = "grid gap-1.5 text-sm font-medium text-ink/70";

export default async function ExpensesPage({ searchParams }: PageProps<"/gastos">) {
  const sp = await searchParams;
  const param = (key: string) => (typeof sp[key] === "string" ? (sp[key] as string) : "");

  const property = Number(param("propiedad")) || null;
  // Sin parámetro "mes" se muestra el mes actual; con "mes" vacío, todos los gastos.
  const month = "mes" in sp ? param("mes") : currentMonth();
  const monthStart = /^\d{4}-\d{2}$/.test(month) ? `${month}-01` : null;
  const monthEnd = monthStart && addDays(monthStart, daysInMonth(month));
  const today = new Date().toISOString().slice(0, 10);

  const properties = await sql`select id, name from properties order by id`;
  const expenses = await sql`
    select e.id, to_char(e.date, 'YYYY-MM-DD') as date, e.amount, e.currency, e.category, e.notes,
           p.name as property, p.color
    from expenses e join properties p on p.id = e.property_id
    where (${property}::int is null or e.property_id = ${property}::int)
      and (${monthStart}::date is null or (e.date >= ${monthStart}::date and e.date < ${monthEnd}::date))
    order by e.date desc, e.id desc`;

  const totals = new Map<string, number>();
  for (const e of expenses) totals.set(e.currency, (totals.get(e.currency) ?? 0) + Number(e.amount));

  return (
    <>
      <PageHeader
        eyebrow="Egresos"
        title="Gastos"
        subtitle={`${expenses.length} ${expenses.length === 1 ? "gasto" : "gastos"}`}
      />

      <div className="grid gap-6">
        <div className="card p-6">
          <ExpenseForm
            action={addExpense}
            properties={properties as { id: number; name: string }[]}
            defaults={{ date: today }}
            submitLabel="Agregar gasto"
          />
        </div>

        <form className="card flex flex-wrap items-end gap-4 p-5">
          <label className={label}>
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
          <label className={label}>
            Mes (vacío = todos)
            <input type="month" name="mes" defaultValue={month} className="field w-auto!" />
          </label>
          <div className="ml-auto flex items-center gap-3 text-sm">
            <Link href="/gastos" className="text-ink/50 hover:text-ink hover:underline">
              Limpiar
            </Link>
            <button className="btn">Filtrar</button>
          </div>
        </form>

        {totals.size > 0 && (
          <div className="flex flex-wrap gap-4">
            {[...totals].map(([currency, amount]) => (
              <div key={currency} className="min-w-52 rounded-2xl bg-sand/60 p-5">
                <div className="text-xs font-medium uppercase tracking-wider text-ink/50">Total en {currency}</div>
                <div className="mt-1 font-display text-2xl">{money(amount, currency)}</div>
              </div>
            ))}
          </div>
        )}

        <div className="card overflow-x-auto">
          <table className="w-full min-w-[40rem] text-left text-sm">
            <thead className="bg-sand/40 text-xs uppercase tracking-wider text-ink/50">
              <tr>
                <th className="px-6 py-4 font-medium">Fecha</th>
                <th className="font-medium">Propiedad</th>
                <th className="font-medium">Categoría</th>
                <th className="font-medium">Notas</th>
                <th className="text-right font-medium">Monto</th>
                <th className="w-24 px-6" />
              </tr>
            </thead>
            <tbody>
              {expenses.map((e) => (
                <tr key={e.id} className="border-t border-sand-deep/30 transition-colors hover:bg-foam/50">
                  <td className="px-6 py-4 font-medium">{shortDate(e.date)}</td>
                  <td>
                    <span className="mr-2 inline-block size-2.5 rounded-full" style={{ background: e.color }} />
                    {e.property}
                  </td>
                  <td>
                    <span className="rounded-full bg-sand/60 px-2.5 py-1 text-xs">{e.category}</span>
                  </td>
                  <td className="text-ink/60">{e.notes}</td>
                  <td className="text-right font-medium">{money(e.amount, e.currency)}</td>
                  <td className="px-6">
                    <div className="flex items-center justify-end gap-3 text-xs">
                      <Link href={`/gastos/${e.id}/editar`} className="text-ocean hover:underline">
                        Editar
                      </Link>
                      <form action={deleteExpense.bind(null, e.id)}>
                        <button className="text-red-600/80 hover:text-red-700 hover:underline">Borrar</button>
                      </form>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {expenses.length === 0 && <p className="p-8 text-center text-ink/50">No hay gastos con estos filtros.</p>}
        </div>
      </div>
    </>
  );
}
