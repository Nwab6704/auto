import { NextResponse } from "next/server";

export const json = (data, status = 200) =>
  NextResponse.json(data, { status, headers: { "Cache-Control": "no-store" } });

// Rejects cross-site POSTs (CSRF protection on top of SameSite cookies).
export function sameOrigin(request) {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  try {
    return new URL(origin).host === request.headers.get("host");
  } catch {
    return false;
  }
}

export const appUrl = (request) => (process.env.APP_URL || new URL(request.url).origin).replace(/\/$/, "");
