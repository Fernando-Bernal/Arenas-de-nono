"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { sql } from "@/lib/db";

const text = (fd: FormData, key: string) => String(fd.get(key) ?? "").trim() || null;

export async function saveBooking(id: number | null, _: string | undefined, fd: FormData) {
  const check_in = text(fd, "check_in");
  const check_out = text(fd, "check_out");
  const nc = Object.fromEntries(
    ["name", "dni", "email", "phone", "patente"].map((k) => [k, text(fd, `new_client_${k}`)]),
  );
  const hasNewClient = Object.values(nc).some(Boolean);
  let clientId = Number(fd.get("client_id")) || null;
  let createdClient = false;

  let bookingId = id;
  try {
    if (hasNewClient) {
      const [c] = await sql`insert into clients (name, dni, email, phone, patente)
        values (${nc.name}, ${nc.dni}, ${nc.email}, ${nc.phone}, ${nc.patente}) returning id`;
      clientId = c.id;
      createdClient = true;
    }
    const v = {
      property_id: Number(fd.get("property_id")),
      guests: Number(fd.get("guests")) || null,
      source: text(fd, "source"),
      total: Number(fd.get("total_amount")),
      currency: text(fd, "currency"),
      notes: text(fd, "notes"),
    };
    if (id) {
      await sql`update bookings set property_id = ${v.property_id}, client_id = ${clientId},
        check_in = ${check_in}, check_out = ${check_out}, guests = ${v.guests}, source = ${v.source},
        total_amount = ${v.total}, currency = ${v.currency}, notes = ${v.notes} where id = ${id}`;
    } else {
      const [b] = await sql`insert into bookings
        (property_id, client_id, check_in, check_out, guests, source, total_amount, currency, notes)
        values (${v.property_id}, ${clientId}, ${check_in}, ${check_out}, ${v.guests}, ${v.source},
                ${v.total}, ${v.currency}, ${v.notes}) returning id`;
      bookingId = b.id;
    }
  } catch (e) {
    if (createdClient) await sql`delete from clients where id = ${clientId}`;
    const code = (e as { code?: string }).code;
    if (code === "23P01") return "Esas fechas se solapan con otra reserva de la misma propiedad";
    if (code === "23514") return "La salida debe ser posterior a la entrada";
    throw e;
  }
  revalidatePath("/", "layout");
  redirect(`/reservas/${bookingId}`);
}

export async function cancelBooking(id: number) {
  await sql`update bookings set status = 'cancelada' where id = ${id}`;
  revalidatePath("/", "layout");
}

export async function addPayment(bookingId: number, fd: FormData) {
  // El pago hereda la moneda de la reserva para que el saldo se calcule sin conversiones.
  await sql`insert into payments (booking_id, amount, currency, paid_at, kind, method, notes)
    select ${bookingId}::int, ${Number(fd.get("amount"))}::numeric, currency, ${text(fd, "paid_at")}::date,
           ${text(fd, "kind")}, ${text(fd, "method")}, ${text(fd, "notes")}
    from bookings where id = ${bookingId}`;
  revalidatePath(`/reservas/${bookingId}`);
}

export async function deletePayment(bookingId: number, paymentId: number) {
  await sql`delete from payments where id = ${paymentId}`;
  revalidatePath(`/reservas/${bookingId}`);
}
