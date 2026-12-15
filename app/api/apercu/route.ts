import { NextRequest, NextResponse } from "next/server"
import { COOKIE_APERCU, COOKIE_NOM, verifierSession } from "@/lib/auth"

export async function POST(request: NextRequest) {
  const autorise = await verifierSession(
    request.cookies.get(COOKIE_NOM)?.value,
    process.env.SITE_PASSWORD,
  )
  if (!autorise) {
    return NextResponse.json({ ok: false }, { status: 401 })
  }

  let corps: { cote?: string | null } = {}
  try {
    corps = (await request.json()) as { cote?: string | null }
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 })
  }

  const reponse = NextResponse.json({ ok: true })
  if (corps.cote === "paternel" || corps.cote === "maternel") {
    reponse.cookies.set(COOKIE_APERCU, corps.cote, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
    })
  } else {
    reponse.cookies.delete(COOKIE_APERCU)
  }
  return reponse
}
