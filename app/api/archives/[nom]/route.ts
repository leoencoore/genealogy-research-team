import { NextRequest } from "next/server"
import { reponseArchive } from "@/lib/archives"
import { COOKIE_APERCU, COOKIE_INVITE, COOKIE_NOM, verifierSession } from "@/lib/auth"
import { filtrerBranche } from "@/lib/branche"
import { chargerArbre } from "@/lib/donnees/charger"
import { coteSession } from "@/lib/partages"

export async function GET(
  request: NextRequest,
  contexte: { params: Promise<{ nom: string }> },
) {
  const { nom } = await contexte.params
  const telechargement = request.nextUrl.searchParams.get("telecharger") === "1"
  const cookieProprietaire = request.cookies.get(COOKIE_NOM)?.value
  const motDePasse = process.env.SITE_PASSWORD

  const estProprietaire = await verifierSession(cookieProprietaire, motDePasse)
  if (estProprietaire) {
    const apercu = request.cookies.get(COOKIE_APERCU)?.value
    if (apercu === "paternel" || apercu === "maternel") {
      const chg = await chargerArbre()
      if (!chg.ok) {
        return reponseArchive({ nom, telechargement })
      }
      return reponseArchive({
        nom,
        branche: filtrerBranche(chg.arbre, apercu),
        telechargement,
      })
    }
    return reponseArchive({
      nom,
      cookie: cookieProprietaire,
      motDePasse,
      telechargement,
    })
  }

  const coteInvite = await coteSession(request.cookies.get(COOKIE_INVITE)?.value)
  if (!coteInvite) {
    return reponseArchive({ nom, telechargement })
  }
  const chargement = await chargerArbre()
  if (!chargement.ok) {
    return reponseArchive({ nom, telechargement })
  }
  return reponseArchive({
    nom,
    branche: filtrerBranche(chargement.arbre, coteInvite),
    telechargement,
  })
}
