import { NextRequest, NextResponse } from "next/server";
import { createSession, getDemoUser, SESSION_COOKIE_NAME, sessionCookieOptions } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const demo = getDemoUser();
    if (!demo) {
      return NextResponse.json({ error: "Demo workspace unavailable." }, { status: 500 });
    }
    const { token, expiresAt } = createSession(demo.id);
    const res = NextResponse.json({ user: demo });
    res.cookies.set(SESSION_COOKIE_NAME, token, sessionCookieOptions(expiresAt, req));
    return res;
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to start demo session.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
