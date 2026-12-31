import { adminConfigured, passwordMatches } from "@/lib/admin";
import { json, sameOrigin } from "@/lib/http";
import { cookieOptions, seal } from "@/lib/session";

export async function POST(request) {
  if (!sameOrigin(request)) return json({ error: "Forbidden" }, 403);
  if (!adminConfigured()) {
    return json({ error: "Set ADMIN_PASSWORD (12+ characters) and SESSION_SECRET (32+) on the server." }, 503);
  }
  const { password } = await request.json().catch(() => ({}));
  if (!password || !passwordMatches(password)) {
    await new Promise((r) => setTimeout(r, 1500)); // slows guessing; use a long password
    return json({ error: "Incorrect password." }, 401);
  }
  const res = json({ ok: true });
  res.cookies.set("admin_session", seal({ role: "admin" }, 3600), cookieOptions(3600));
  return res;
}
