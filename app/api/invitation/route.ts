import { NextRequest, NextResponse } from "next/server"
import { COOKIE_INVITE, COOKIE_MAX_AGE } from "@/lib/auth"
import { connecter } from "@/lib/partages"

export async function POST(request: NextRequest) {
  let corps: { token?: string; code?: string } = {}
  try {
    corps = (await request.json()) as { token?: string; code?: string }
  } catch {
    return NextResponse.json({ ok: false, erreur: "Requête invalide." }, { status: 400 })
  }

  const jeton = await connecter(corps.token ?? "", corps.code ?? "")
  if (!jeton) {
    return NextResponse.json(
      { ok: false, erreur: "Invitation invalide, révoquée ou code incorrect." },
      { status: 401 },
    )
  }

  const reponse = NextResponse.json({ ok: true })
  reponse.cookies.set(COOKIE_INVITE, jeton, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: COOKIE_MAX_AGE,
  })
  return reponse
}
