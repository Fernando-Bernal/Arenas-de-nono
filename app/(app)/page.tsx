import Link from "next/link";
import PageHeader from "@/components/PageHeader";
import { sql } from "@/lib/db";
import { addDays, currentMonth, daysInMonth, monthLabel, nightsBetween, shiftMonth } from "@/lib/dates";

const WEEKDAYS = ["D", "L", "M", "M", "J", "V", "S"];
const arrow = "flex size-10 items-center justify-center rounded-full bg-white/15 text-lg backdrop-blur transition hover:bg-white/30";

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
           to_char(b.check_out, 'YYYY-MM-DD') as check_out,
           coalesce(c.name, c.email, c.phone, c.dni, 'Sin nombre') as client
    from bookings b left join clients c on c.id = b.client_id
    where b.status = 'confirmada' and b.check_in < ${next}::date and b.check_out > ${first}::date`;

  return (
    <>
      <PageHeader eyebrow="Disponibilidad" title={<span className="capitalize">{monthLabel(ym)}</span>}>
        <Link href={`/?month=${shiftMonth(ym, -1)}`} className={arrow} aria-label="Mes anterior">
          ←
        </Link>
        <Link href={`/?month=${shiftMonth(ym, 1)}`} className={arrow} aria-label="Mes siguiente">
          →
        </Link>
        <Link href="/reservas/nueva" className="btn-light ml-2">
          + Nueva reserva
        </Link>
      </PageHeader>

      <div className="card overflow-x-auto">
        <div className="min-w-[56rem] text-xs">
          <div className="flex">
            <div className="w-44 shrink-0" />
            <div className="grid flex-1" style={columns}>
              {Array.from({ length: days }, (_, i) => (
                <div key={i} className={`py-3 text-center ${weekend(i) ? "bg-sand/50" : ""}`}>
                  <div className="text-[10px] font-medium text-ink/40">{WEEKDAYS[weekday(i)]}</div>
                  <div
                    className={`mx-auto mt-0.5 flex size-6 items-center justify-center rounded-full font-semibold ${
                      addDays(first, i) === today ? "bg-ocean text-white" : ""
                    }`}
                  >
                    {i + 1}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {properties.map((p) => (
            <div key={p.id} className="flex border-t border-sand-deep/30">
              <div className="flex w-44 shrink-0 items-center gap-3 px-5 text-sm font-semibold">
                <span className="size-3 rounded-full ring-4 ring-offset-0" style={{ background: p.color, ["--tw-ring-color" as string]: `${p.color}66` }} />
                {p.name}
              </div>
              <div className="grid flex-1" style={columns}>
                {Array.from({ length: days }, (_, i) => (
                  <Link
                    key={i}
                    href={`/reservas/nueva?property=${p.id}&check_in=${addDays(first, i)}`}
                    className={`h-16 border-l border-sand-deep/20 transition-colors hover:bg-foam ${
                      weekend(i) ? "bg-sand/50" : ""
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
                        className="z-10 m-1.5 flex items-center truncate rounded-xl px-3 text-[13px] font-semibold text-ink/90 shadow-sm ring-1 ring-black/5 transition hover:-translate-y-px hover:shadow-md"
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
