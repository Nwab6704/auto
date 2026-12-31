import { NextResponse } from "next/server";
import { appUrl } from "@/lib/http";
import { graph } from "@/lib/meta";
import { cookieOptions, isBlocked, seal } from "@/lib/session";

export async function GET(request) {
  const base = appUrl(request);
  const query = new URL(request.url).searchParams;
  const back = (error) => {
    const res = NextResponse.redirect(`${base}/dashboard${error ? `?error=${error}` : "?connected=1"}`);
    res.cookies.delete("fb_state");
    return res;
  };

  if (!query.get("state") || query.get("state") !== request.cookies.get("fb_state")?.value) return back("state");
  const code = query.get("code");
  if (!code) return back("denied");

  try {
    const client = { client_id: process.env.FACEBOOK_APP_ID, client_secret: process.env.FACEBOOK_APP_SECRET };
    const short = await graph("oauth/access_token", {
      params: { ...client, redirect_uri: `${base}/api/auth/callback`, code },
    });
    const long = await graph("oauth/access_token", {
      params: { ...client, grant_type: "fb_exchange_token", fb_exchange_token: short.access_token },
    });
    const user = await graph("me", { token: long.access_token, params: { fields: "id,name" } });
    if (isBlocked(user.id)) return back("blocked");

    const maxAge = Math.min(long.expires_in || 86400, 60 * 86400);
    const res = back();
    res.cookies.set("fb_session", seal({ token: long.access_token, user }, maxAge), cookieOptions(maxAge));
    return res;
  } catch (error) {
    console.error(error.message);
    return back("oauth");
  }
}
