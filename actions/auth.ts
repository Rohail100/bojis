"use server";

import { verifyPassword } from "@/lib/admin";
import { COOKIE_NAME, MAX_AGE, signSession } from "@/lib/session";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export async function loginAction(formData: FormData) {
  const password = formData.get("password") as string;
  const storedHash = process.env.ADMIN_PASSWORD_HASH;

  if (!storedHash) {
    return { error: "Admin password not configured" };
  }

  if (!verifyPassword(password, storedHash)) {
    return { error: "Invalid password" };
  }

  const signed = signSession("authenticated");
  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, signed, {
    path: "/",
    httpOnly: true,
    sameSite: "lax",
    maxAge: MAX_AGE,
  });

  redirect("/admin");
}

export async function logoutAction() {
  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, "", {
    path: "/",
    httpOnly: true,
    sameSite: "lax",
    maxAge: 0,
  });

  redirect("/admin/login");
}
