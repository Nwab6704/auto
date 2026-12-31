import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { appUrl } from "@/lib/http";
import { SCOPES, VERSION } from "@/lib/meta";
import { cookieOptions } from "@/lib/session";

export async function GET(request) {
  const base = appUrl(request);
  const { FACEBOOK_APP_ID, FACEBOOK_APP_SECRET, SESSION_SECRET } = process.env;
  if (!FACEBOOK_APP_ID || !FACEBOOK_APP_SECRET || (SESSION_SECRET || "").length < 32) {
    return NextResponse.redirect(`${base}/dashboard?error=not_configured`);
  }
  const state = crypto.randomBytes(24).toString("hex");
  const url = new URL(`https://www.facebook.com/${VERSION}/dialog/oauth`);
  url.search = new URLSearchParams({
    client_id: FACEBOOK_APP_ID,
    redirect_uri: `${base}/api/auth/callback`,
    state,
    scope: SCOPES.join(","),
    response_type: "code",
  }).toString();
  const res = NextResponse.redirect(url);
  res.cookies.set("fb_state", state, cookieOptions(600));
  return res;
}
