import crypto from "crypto";

export const SESSION_SECRET = process.env.ADMIN_PASSWORD_HASH || "dev-secret";
export const COOKIE_NAME = "admin_session";
export const MAX_AGE = 60 * 60 * 24 * 7; // 7 days

export function signSession(value: string): string {
  const hmac = crypto.createHmac("sha256", SESSION_SECRET);
  const signature = hmac.update(value).digest("hex");
  return `${value}.${signature}`;
}

export function verifySession(cookie: string): string | null {
  const parts = cookie.split(".");
  if (parts.length !== 2) return null;

  const [value, signature] = parts;
  const hmac = crypto.createHmac("sha256", SESSION_SECRET);
  const expected = hmac.update(value).digest("hex");

  if (signature !== expected) return null;
  return value;
}
