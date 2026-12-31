// Server only. Thin wrapper over the official Graph API.
import crypto from "node:crypto";
import { json } from "./http";
import { isBlocked, readCookie } from "./session";

export const VERSION = process.env.GRAPH_API_VERSION || "v26.0";
export const SCOPES = [
  "pages_show_list",
  "pages_read_engagement",
  "pages_read_user_content",
  "pages_manage_engagement",
];

export class MetaError extends Error {
  constructor(message, code, status = 502) {
    super(message);
    this.code = code;
    this.status = status;
  }
}

export async function graph(path, { token, method = "GET", params = {} } = {}) {
  const url = new URL(`https://graph.facebook.com/${VERSION}/${path}`);
  const query = new URLSearchParams(params);
  if (token) {
    query.set("appsecret_proof", crypto.createHmac("sha256", process.env.FACEBOOK_APP_SECRET).update(token).digest("hex"));
  }
  const init = { method, cache: "no-store", headers: token ? { Authorization: `Bearer ${token}` } : {} };
  if (method === "POST") init.body = query;
  else url.search = query.toString();

  const res = await fetch(url, init);
  const data = await res.json().catch(() => null);
  if (!res.ok || !data || data.error) {
    throw new MetaError(data?.error?.message || "Facebook request failed", data?.error?.code);
  }
  return data;
}

export async function listPages(userToken) {
  const data = await graph("me/accounts", { token: userToken, params: { fields: "id,name,access_token,tasks", limit: "100" } });
  return data.data || [];
}

export async function requireUser() {
  const session = await readCookie("fb_session");
  if (!session) throw new MetaError("Connect your Facebook account first.", 190, 401);
  if (isBlocked(session.user.id)) throw new MetaError("This account has been blocked by the administrator.", "blocked", 403);
  return session;
}

export async function requirePage(pageId) {
  const { token } = await requireUser();
  const page = (await listPages(token)).find((p) => p.id === pageId);
  if (!page) throw new MetaError("You do not manage that Page.", "page", 403);
  return page;
}

// Comments left by other people on the Page's 10 most recent posts.
export async function pageComments(page) {
  const feed = await graph(`${page.id}/feed`, {
    token: page.access_token,
    params: {
      limit: "10",
      fields: "id,comments.filter(stream).order(reverse_chronological).limit(25){id,from,created_time,user_likes,can_like,can_comment}",
    },
  });
  return (feed.data || []).flatMap((post) =>
    (post.comments?.data || [])
      .filter((c) => c.from?.id !== page.id)
      .map((c) => ({
        id: c.id,
        postId: post.id,
        authorId: c.from?.id || null,
        createdTime: c.created_time,
        liked: !!c.user_likes,
        canLike: c.can_like !== false,
        canReply: c.can_comment !== false,
      }))
  );
}

export function fail(error) {
  if (error instanceof MetaError) return json({ error: error.message, code: error.code }, error.status);
  console.error(error.message);
  return json({ error: "Server error. Check the environment variables and logs." }, 500);
}
