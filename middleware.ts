import { NextRequest, NextResponse } from "next/server"
import { COOKIE_INVITE, COOKIE_NOM, formatInviteValide, verifierSession } from "@/lib/auth"

const CHEMINS_OUVERTS = new Set(["/login", "/api/login", "/invitation", "/api/invitation"])
const CHEMINS_PROPRIETAIRE = new Set(["/partages", "/api/partages", "/api/apercu"])

export async function middleware(request: NextRequest) {
  const secret = process.env.SITE_PASSWORD
  if (!secret) {
    return new NextResponse("Configuration manquante : SITE_PASSWORD.", {
      status: 503,
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "X-Robots-Tag": "noindex, nofollow",
      },
    })
  }

  const { pathname } = request.nextUrl
  if (
    process.env.NODE_ENV !== "production" &&
    (pathname === "/apercu" || pathname.startsWith("/apercu/"))
  ) {
    return NextResponse.next()
  }
  if (CHEMINS_OUVERTS.has(pathname)) {
    return NextResponse.next()
  }

  const jeton = request.cookies.get(COOKIE_NOM)?.value
  if (await verifierSession(jeton, secret)) {
    return NextResponse.next()
  }

  if (
    !CHEMINS_PROPRIETAIRE.has(pathname) &&
    formatInviteValide(request.cookies.get(COOKIE_INVITE)?.value)
  ) {
    return NextResponse.next()
  }

  if (pathname.startsWith("/api/")) {
    return NextResponse.json(
      { ok: false },
      {
        status: 401,
        headers: {
          "Cache-Control": "private, no-store",
          "X-Robots-Tag": "noindex, nofollow, noarchive",
        },
      },
    )
  }

  const url = request.nextUrl.clone()
  url.pathname = "/login"
  url.search = ""
  return NextResponse.redirect(url)
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|robots.txt).*)"],
}
