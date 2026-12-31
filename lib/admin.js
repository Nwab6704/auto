import crypto from "node:crypto";

const digest = (value) => crypto.createHash("sha256").update(String(value)).digest();

export const adminConfigured = () =>
  (process.env.ADMIN_PASSWORD || "").length >= 12 && (process.env.SESSION_SECRET || "").length >= 32;

export const passwordMatches = (input) =>
  crypto.timingSafeEqual(digest(input), digest(process.env.ADMIN_PASSWORD));
