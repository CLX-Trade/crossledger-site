import { NextResponse } from "next/server";

// Runs on the landing page and on /api/geo. Vercel injects the visitor's
// country as `x-vercel-ip-country`; we surface it to the client as a readable
// cookie so the presale widget can disable itself in restricted jurisdictions.
//
// /api/geo is answered here and has no page or API route behind it. The widget
// calls it when the cookie is missing: a returning visitor can get the cached
// homepage back as a 304, which carries no Set-Cookie, after the one-hour
// cookie has expired. It returns the same country and re-sets the cookie, and
// is never cached.
//
// This is an IP-based control. It is a good-faith screen, not a guarantee of
// identity or residence — the FAQ copy says exactly that and must stay aligned.
export const config = { matcher: ["/", "/api/geo"] };

export function middleware(request) {
  const country = request.headers.get("x-vercel-ip-country") || "XX";
  const res = request.nextUrl.pathname === "/api/geo"
    ? NextResponse.json({ country }, { headers: { "Cache-Control": "private, no-store" } })
    : NextResponse.next();
  res.cookies.set("clxt_geo", country, {
    path: "/",
    sameSite: "lax",
    httpOnly: false, // must be readable by the presale widget
    maxAge: 3600,
  });
  return res;
}
