import { json, sameOrigin } from "@/lib/http";
import { fail, graph, pageComments, requirePage } from "@/lib/meta";

export async function POST(request) {
  if (!sameOrigin(request)) return json({ error: "Forbidden" }, 403);
  try {
    const { pageId, commentId, message } = await request.json().catch(() => ({}));
    const text = typeof message === "string" ? message.trim() : "";
    if (!text || text.length > 500) return json({ error: "Reply must be 1-500 characters.", code: "skip" }, 400);

    const page = await requirePage(pageId);
    const target = (await pageComments(page)).find((c) => c.id === commentId);
    if (!target) return json({ error: "Comment not found on this Page.", code: "skip" }, 404);
    if (!target.canReply) return json({ skipped: true });

    // Duplicate guard that survives cleared browser storage: ask Facebook.
    const replies = await graph(`${target.id}/comments`, {
      token: page.access_token,
      params: { fields: "from", limit: "100" },
    });
    if ((replies.data || []).some((r) => r.from?.id === page.id)) return json({ skipped: true });

    await graph(`${target.id}/comments`, { token: page.access_token, method: "POST", params: { message: text } });
    return json({ ok: true });
  } catch (error) {
    return fail(error);
  }
}
