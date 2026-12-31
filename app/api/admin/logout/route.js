import { json, sameOrigin } from "@/lib/http";

export async function POST(request) {
  if (!sameOrigin(request)) return json({ error: "Forbidden" }, 403);
  const res = json({ ok: true });
  res.cookies.delete("admin_session");
  return res;
}
