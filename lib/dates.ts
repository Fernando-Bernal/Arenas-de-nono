// Las fechas viajan como "YYYY-MM-DD" y se operan en UTC para evitar corrimientos por zona horaria.
const DAY = 86_400_000;
const ms = (d: string) => Date.parse(`${d}T00:00:00Z`);

export const nightsBetween = (from: string, to: string) => Math.round((ms(to) - ms(from)) / DAY);

export const addDays = (d: string, n: number) => new Date(ms(d) + n * DAY).toISOString().slice(0, 10);

export const currentMonth = () => new Date().toISOString().slice(0, 7);

export function daysInMonth(ym: string) {
  const [y, m] = ym.split("-").map(Number);
  return new Date(Date.UTC(y, m, 0)).getUTCDate();
}

export function shiftMonth(ym: string, n: number) {
  const [y, m] = ym.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1 + n, 1)).toISOString().slice(0, 7);
}

export const monthLabel = (ym: string) =>
  new Date(ms(`${ym}-01`)).toLocaleDateString("es-AR", { month: "long", year: "numeric", timeZone: "UTC" });

export const shortDate = (d: string) =>
  new Date(ms(d)).toLocaleDateString("es-AR", { day: "numeric", month: "short", timeZone: "UTC" });
