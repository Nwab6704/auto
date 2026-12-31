import { json } from "@/lib/http";
import { fail, pageComments, requirePage } from "@/lib/meta";

export async function GET(request) {
  const query = new URL(request.url).searchParams;
  const since = Number(query.get("since")) || Date.now();
  try {
    const page = await requirePage(query.get("pageId"));
    const comments = (await pageComments(page))
      .filter((c) => Date.parse(c.createdTime) >= since)
      .sort((a, b) => Date.parse(a.createdTime) - Date.parse(b.createdTime));
    return json({ comments });
  } catch (error) {
    return fail(error);
  }
}
