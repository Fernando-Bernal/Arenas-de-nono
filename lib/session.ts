import { SignJWT, jwtVerify } from "jose";

export const COOKIE = "session";
const key = () => new TextEncoder().encode(process.env.SESSION_SECRET);

export const signSession = () =>
  new SignJWT({}).setProtectedHeader({ alg: "HS256" }).setExpirationTime("30d").sign(key());

export async function isValidSession(token?: string) {
  if (!token) return false;
  try {
    await jwtVerify(token, key());
    return true;
  } catch {
    return false;
  }
}
