import BookingForm from "@/components/BookingForm";
import { addDays } from "@/lib/dates";
import { sql } from "@/lib/db";
import { saveBooking } from "../actions";

export default async function NewBookingPage({ searchParams }: PageProps<"/reservas/nueva">) {
  const { property, check_in } = await searchParams;
  const [properties, clients] = await Promise.all([
    sql`select id, name from properties order by id`,
    sql`select id, name from clients order by name`,
  ]);
  const start = typeof check_in === "string" ? check_in : undefined;

  return (
    <>
      <h1 className="mb-6 text-2xl font-semibold tracking-tight">Nueva reserva</h1>
      <BookingForm
        isNew
        action={saveBooking.bind(null, null)}
        properties={properties as { id: number; name: string }[]}
        clients={clients as { id: number; name: string }[]}
        defaults={{
          property_id: Number(property) || undefined,
          check_in: start,
          check_out: start && addDays(start, 1),
        }}
      />
    </>
  );
}
