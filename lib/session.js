// Server only. Sessions live in encrypted, httpOnly cookies, so no database is needed.
import crypto from "node:crypto";
import { cookies } from "next/headers";

function key() {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) throw new Error("SESSION_SECRET must be at least 32 characters");
  return crypto.createHash("sha256").update(secret).digest();
}

export function seal(data, maxAgeSeconds) {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", key(), iv);
  const body = Buffer.concat([
    cipher.update(JSON.stringify({ ...data, exp: Date.now() + maxAgeSeconds * 1000 }), "utf8"),
    cipher.final(),
  ]);
  return Buffer.concat([iv, cipher.getAuthTag(), body]).toString("base64url");
}

export function unseal(value) {
  try {
    const raw = Buffer.from(value, "base64url");
    const decipher = crypto.createDecipheriv("aes-256-gcm", key(), raw.subarray(0, 12), { authTagLength: 16 });
    decipher.setAuthTag(raw.subarray(12, 28));
    const data = JSON.parse(Buffer.concat([decipher.update(raw.subarray(28)), decipher.final()]).toString("utf8"));
    return data.exp > Date.now() ? data : null;
  } catch {
    return null;
  }
}

export const cookieOptions = (maxAge) => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  path: "/",
  maxAge,
});

export async function readCookie(name) {
  const value = (await cookies()).get(name)?.value;
  return value ? unseal(value) : null;
}

export const isBlocked = (userId) =>
  (process.env.BLOCKED_USER_IDS || "").split(",").map((s) => s.trim()).filter(Boolean).includes(userId);
