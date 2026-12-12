import Link from "next/link";
import { sql } from "@/lib/db";
import { addDays, currentMonth, daysInMonth, monthLabel, nightsBetween, shiftMonth } from "@/lib/dates";

const WEEKDAYS = ["D", "L", "M", "M", "J", "V", "S"];
const arrow = "rounded-lg px-3 py-1 text-lg transition-colors hover:bg-neutral-100";

export default async function CalendarPage({ searchParams }: PageProps<"/">) {
  const { month } = await searchParams;
  const ym = typeof month === "string" && /^\d{4}-\d{2}$/.test(month) ? month : currentMonth();
  const days = daysInMonth(ym);
  const first = `${ym}-01`;
  const next = addDays(first, days);
  const today = new Date().toISOString().slice(0, 10);
  const weekday = (i: number) => new Date(`${addDays(first, i)}T00:00:00Z`).getUTCDay();
  const weekend = (i: number) => [0, 6].includes(weekday(i));
  const columns = { gridTemplateColumns: `repeat(${days}, minmax(0, 1fr))` };

  const properties = await sql`select id, name, color from properties order by id`;
  const bookings = await sql`
    select b.id, b.property_id, to_char(b.check_in, 'YYYY-MM-DD') as check_in,
           to_char(b.check_out, 'YYYY-MM-DD') as check_out, c.name as client
    from bookings b join clients c on c.id = b.client_id
    where b.status = 'confirmada' and b.check_in < ${next}::date and b.check_out > ${first}::date`;

  return (
    <>
      <div className="mb-6 flex items-center gap-2">
        <Link href={`/?month=${shiftMonth(ym, -1)}`} className={arrow}>
          ←
        </Link>
        <h1 className="w-48 text-center text-2xl font-semibold capitalize tracking-tight">{monthLabel(ym)}</h1>
        <Link href={`/?month=${shiftMonth(ym, 1)}`} className={arrow}>
          →
        </Link>
        <Link href="/reservas/nueva" className="btn ml-auto">
          Nueva reserva
        </Link>
      </div>

      <div className="card overflow-x-auto">
        <div className="min-w-[56rem] text-xs">
          <div className="flex">
            <div className="w-40 shrink-0" />
            <div className="grid flex-1" style={columns}>
              {Array.from({ length: days }, (_, i) => (
                <div
                  key={i}
                  className={`py-2 text-center ${weekend(i) ? "bg-neutral-50" : ""}`}
                >
                  <div className="text-[10px] text-neutral-400">{WEEKDAYS[weekday(i)]}</div>
                  <div
                    className={`mx-auto flex size-6 items-center justify-center rounded-full font-medium ${
                      addDays(first, i) === today ? "bg-black text-white" : ""
                    }`}
                  >
                    {i + 1}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {properties.map((p) => (
            <div key={p.id} className="flex border-t border-neutral-200">
              <div className="flex w-40 shrink-0 items-center gap-2 px-4 text-sm font-medium">
                <span className="size-2.5 rounded-full" style={{ background: p.color }} />
                {p.name}
              </div>
              <div className="grid flex-1" style={columns}>
                {Array.from({ length: days }, (_, i) => (
                  <Link
                    key={i}
                    href={`/reservas/nueva?property=${p.id}&check_in=${addDays(first, i)}`}
                    className={`h-14 border-l border-neutral-100 transition-colors hover:bg-neutral-100 ${
                      weekend(i) ? "bg-neutral-50" : ""
                    }`}
                    style={{ gridColumn: i + 1, gridRow: 1 }}
                  />
                ))}
                {bookings
                  .filter((b) => b.property_id === p.id)
                  .map((b) => {
                    const start = b.check_in > first ? b.check_in : first;
                    const end = b.check_out < next ? b.check_out : next;
                    return (
                      <Link
                        key={b.id}
                        href={`/reservas/${b.id}`}
                        title={b.client}
                        className="z-10 m-1 flex items-center truncate rounded-lg px-2 font-medium text-black shadow-sm transition-shadow hover:shadow-md"
                        style={{
                          background: p.color,
                          gridRow: 1,
                          gridColumn: `${nightsBetween(first, start) + 1} / span ${nightsBetween(start, end)}`,
                        }}
                      >
                        {b.client}
                      </Link>
                    );
                  })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
