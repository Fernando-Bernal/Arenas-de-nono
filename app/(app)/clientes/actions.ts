"use server";

import { revalidatePath } from "next/cache";
import { sql } from "@/lib/db";

const text = (fd: FormData, key: string) => String(fd.get(key) ?? "").trim() || null;

export async function createClient(fd: FormData) {
  const [name, dni, email, phone, patente] = ["name", "dni", "email", "phone", "patente"].map((k) => text(fd, k));
  if (![name, dni, email, phone, patente].some(Boolean)) return;

  await sql`insert into clients (name, dni, email, phone, patente) values (${name}, ${dni}, ${email}, ${phone}, ${patente})`;
  revalidatePath("/clientes");
}
