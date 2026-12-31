import { json, sameOrigin } from "@/lib/http";
import { fail, graph, pageComments, requirePage } from "@/lib/meta";

export async function POST(request) {
  if (!sameOrigin(request)) return json({ error: "Forbidden" }, 403);
  try {
    const { pageId, commentId } = await request.json().catch(() => ({}));
    const page = await requirePage(pageId);
    // Only comments found on this Page's own posts can be acted on.
    const target = (await pageComments(page)).find((c) => c.id === commentId);
    if (!target) return json({ error: "Comment not found on this Page.", code: "skip" }, 404);
    if (target.liked || !target.canLike) return json({ skipped: true });
    await graph(`${target.id}/likes`, { token: page.access_token, method: "POST" });
    return json({ ok: true });
  } catch (error) {
    return fail(error);
  }
}
