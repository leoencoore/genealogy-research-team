import { NextRequest, NextResponse } from "next/server"
import { COOKIE_NOM, verifierSession } from "@/lib/auth"
import type { CoteBranche } from "@/lib/branche"
import { baseConfiguree, creerInvitation, revoquerInvitation, type Invitation } from "@/lib/partages"

async function estProprietaire(request: NextRequest): Promise<boolean> {
  return verifierSession(request.cookies.get(COOKIE_NOM)?.value, process.env.SITE_PASSWORD)
}

export async function POST(request: NextRequest) {
  if (!(await estProprietaire(request))) {
    return NextResponse.json({ ok: false, erreur: "Accès réservé au propriétaire." }, { status: 401 })
  }
  if (!baseConfiguree()) {
    return NextResponse.json(
      { ok: false, erreur: "DATABASE_URL est requis pour enregistrer des invitations." },
      { status: 503 },
    )
  }

  let corps: { nom?: string; cote?: string } = {}
  try {
    corps = (await request.json()) as { nom?: string; cote?: string }
  } catch {
    return NextResponse.json({ ok: false, erreur: "JSON invalide." }, { status: 400 })
  }

  const nom = (corps.nom ?? "").trim()
  const cote: CoteBranche = corps.cote === "maternel" ? "maternel" : "paternel"
  if (!nom) {
    return NextResponse.json({ ok: false, erreur: "Nom du destinataire requis." }, { status: 400 })
  }

  const cree = await creerInvitation(nom, cote)
  const invitation: Invitation = {
    id: cree.id,
    nom,
    cote,
    creeLe: new Date().toISOString(),
    revoqueeLe: null,
    actives: 0,
  }
  return NextResponse.json({
    ok: true,
    invitation,
    token: cree.token,
    code: cree.code,
  })
}

export async function DELETE(request: NextRequest) {
  if (!(await estProprietaire(request))) {
    return NextResponse.json({ ok: false, erreur: "Accès réservé au propriétaire." }, { status: 401 })
  }
  const id = request.nextUrl.searchParams.get("id")
  if (!id) {
    return NextResponse.json({ ok: false, erreur: "Identifiant manquant." }, { status: 400 })
  }
  await revoquerInvitation(id)
  return NextResponse.json({ ok: true })
}
