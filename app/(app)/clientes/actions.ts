"use server";

import { revalidatePath } from "next/cache";
import { sql } from "@/lib/db";

const text = (fd: FormData, key: string) => String(fd.get(key) ?? "").trim() || null;

export async function createClient(fd: FormData) {
  await sql`insert into clients (name, phone, email, notes)
    values (${text(fd, "name")}, ${text(fd, "phone")}, ${text(fd, "email")}, ${text(fd, "notes")})`;
  revalidatePath("/clientes");
}
