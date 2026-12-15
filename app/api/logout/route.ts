import { NextRequest, NextResponse } from "next/server"
import { COOKIE_APERCU, COOKIE_INVITE, COOKIE_NOM } from "@/lib/auth"
import { fermerSession } from "@/lib/partages"

export async function POST(request: NextRequest) {
  const jetonInvite = request.cookies.get(COOKIE_INVITE)?.value
  if (jetonInvite) {
    await fermerSession(jetonInvite)
  }

  const reponse = NextResponse.json({ ok: true })
  reponse.cookies.delete(COOKIE_NOM)
  reponse.cookies.delete(COOKIE_INVITE)
  reponse.cookies.delete(COOKIE_APERCU)
  return reponse
}
