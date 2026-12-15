import { NextRequest, NextResponse } from "next/server"
import { COOKIE_MAX_AGE, COOKIE_NOM, jetonSession, verifierMotDePasse } from "@/lib/auth"

export async function POST(request: NextRequest) {
  const secret = process.env.SITE_PASSWORD
  if (!secret) {
    return NextResponse.json(
      { ok: false, erreur: "Configuration serveur incomplète (SITE_PASSWORD)." },
      { status: 503 },
    )
  }

  let corps: { motDePasse?: string } = {}
  try {
    corps = (await request.json()) as { motDePasse?: string }
  } catch {
    return NextResponse.json({ ok: false, erreur: "Requête invalide." }, { status: 400 })
  }

  const saisi = corps.motDePasse ?? ""
  if (!verifierMotDePasse(saisi, secret)) {
    return NextResponse.json(
      { ok: false, erreur: "Mot de passe incorrect." },
      { status: 401 },
    )
  }

  const jeton = await jetonSession(secret)
  const reponse = NextResponse.json({ ok: true })
  reponse.cookies.set(COOKIE_NOM, jeton, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: COOKIE_MAX_AGE,
  })
  return reponse
}
