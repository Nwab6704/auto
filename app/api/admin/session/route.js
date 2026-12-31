import { json } from "@/lib/http";
import { readCookie } from "@/lib/session";

export async function GET() {
  const session = await readCookie("admin_session").catch(() => null);
  return json({ admin: session?.role === "admin" });
}
