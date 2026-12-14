"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { sql } from "@/lib/db";

const text = (fd: FormData, key: string) => String(fd.get(key) ?? "").trim() || null;

export async function addExpense(fd: FormData) {
  await sql`insert into expenses (property_id, date, amount, currency, category, notes)
    values (${Number(fd.get("property_id"))}, ${text(fd, "date")}, ${Number(fd.get("amount"))},
            ${text(fd, "currency")}, ${text(fd, "category")}, ${text(fd, "notes")})`;
  revalidatePath("/gastos");
}

export async function updateExpense(id: number, fd: FormData) {
  await sql`update expenses set property_id = ${Number(fd.get("property_id"))}, date = ${text(fd, "date")},
    amount = ${Number(fd.get("amount"))}, currency = ${text(fd, "currency")}, category = ${text(fd, "category")},
    notes = ${text(fd, "notes")} where id = ${id}`;
  revalidatePath("/gastos");
  redirect("/gastos");
}

export async function deleteExpense(id: number) {
  await sql`delete from expenses where id = ${id}`;
  revalidatePath("/gastos");
}
