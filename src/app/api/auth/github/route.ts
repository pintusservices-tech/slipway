import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const clientId = process.env.GITHUB_CLIENT_ID?.trim();
  if (!clientId) {
    return NextResponse.redirect(new URL("/signup?error=github_not_configured", req.url));
  }

  const state = crypto.randomBytes(16).toString("hex");
  const origin =
    process.env.APP_URL?.trim() ||
    `${req.headers.get("x-forwarded-proto") || "https"}://${req.headers.get("host")}`;
  const redirectUri = `${origin.replace(/\/$/, "")}/api/auth/github/callback`;

  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    scope: "read:user user:email",
    state,
  });

  const res = NextResponse.redirect(
    `https://github.com/login/oauth/authorize?${params.toString()}`
  );
  res.cookies.set("slipway_oauth_state", state, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.FORCE_SECURE_COOKIES === "1" || origin.startsWith("https://"),
    path: "/",
    maxAge: 600,
  });
  return res;
}
