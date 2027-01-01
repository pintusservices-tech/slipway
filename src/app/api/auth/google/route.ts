import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const clientId = process.env.GOOGLE_CLIENT_ID?.trim();
  if (!clientId) {
    return NextResponse.redirect(new URL("/signup?error=google_not_configured", req.url));
  }

  const state = crypto.randomBytes(16).toString("hex");
  const origin =
    process.env.APP_URL?.trim() ||
    `${req.headers.get("x-forwarded-proto") || "https"}://${req.headers.get("host")}`;
  const redirectUri = `${origin.replace(/\/$/, "")}/api/auth/google/callback`;

  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: "code",
    scope: "openid email profile",
    state,
    prompt: "select_account",
  });

  const res = NextResponse.redirect(
    `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`
  );
  res.cookies.set("slipway_google_oauth_state", state, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.FORCE_SECURE_COOKIES === "1" || origin.startsWith("https://"),
    path: "/",
    maxAge: 600,
  });
  return res;
}
