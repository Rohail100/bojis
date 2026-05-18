import crypto from "crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { verifySession } from "./session";

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [salt, hash] = stored.split(":");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return derived === hash;
}

export async function withAdmin() {
  const cookieStore = await cookies();
  const session = cookieStore.get("admin_session");

  if (!session) {
    redirect("/admin/login");
  }

  const value = verifySession(session.value);
  if (!value || value !== "authenticated") {
    redirect("/admin/login");
  }

  return true;
}
