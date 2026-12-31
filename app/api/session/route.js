import { json } from "@/lib/http";
import { fail, listPages, requireUser } from "@/lib/meta";

export async function GET() {
  const configured = !!(process.env.FACEBOOK_APP_ID && process.env.FACEBOOK_APP_SECRET);
  try {
    const { user, token } = await requireUser();
    const pages = (await listPages(token)).map(({ id, name, tasks }) => ({ id, name, tasks }));
    return json({ configured, connected: true, user, pages });
  } catch (error) {
    if (error.status === 401) return json({ configured, connected: false, pages: [] });
    return fail(error);
  }
}
