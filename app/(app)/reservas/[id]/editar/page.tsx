import { notFound } from "next/navigation";
import BookingForm from "@/components/BookingForm";
import { sql } from "@/lib/db";
import { saveBooking } from "../../actions";

export default async function EditBookingPage({ params }: PageProps<"/reservas/[id]/editar">) {
  const id = Number((await params).id);
  const [[booking], properties, clients] = await Promise.all([
    sql`select property_id, client_id, to_char(check_in, 'YYYY-MM-DD') as check_in,
               to_char(check_out, 'YYYY-MM-DD') as check_out, guests, source, total_amount, currency, notes
        from bookings where id = ${id}`,
    sql`select id, name from properties order by id`,
    sql`select id, name from clients order by name`,
  ]);
  if (!booking) notFound();

  return (
    <>
      <h1 className="mb-6 text-2xl font-semibold tracking-tight">Editar reserva</h1>
      <BookingForm
        isNew={false}
        action={saveBooking.bind(null, id)}
        properties={properties as { id: number; name: string }[]}
        clients={clients as { id: number; name: string }[]}
        defaults={booking}
      />
    </>
  );
}
