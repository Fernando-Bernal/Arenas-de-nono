"use server";

import { timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { COOKIE, signSession } from "@/lib/session";

export async function login(_: string | undefined, formData: FormData) {
  const given = Buffer.from(String(formData.get("password")));
  const expected = Buffer.from(process.env.ADMIN_PASSWORD!);
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) {
    return "Contraseña incorrecta";
  }
  (await cookies()).set(COOKIE, await signSession(), {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 30,
  });
  redirect("/");
}

export async function logout() {
  (await cookies()).delete(COOKIE);
  redirect("/login");
}
