import { json, sameOrigin } from "@/lib/http";
import { graph } from "@/lib/meta";
import { readCookie } from "@/lib/session";

export async function POST(request) {
  if (!sameOrigin(request)) return json({ error: "Forbidden" }, 403);
  const session = await readCookie("fb_session");
  if (session) {
    // Revoke the app's permissions so disconnect is real, not just local.
    await graph("me/permissions", { token: session.token, method: "DELETE" }).catch(() => {});
  }
  const res = json({ ok: true });
  res.cookies.delete("fb_session");
  return res;
}
