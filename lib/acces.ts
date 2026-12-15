import { cookies } from "next/headers"
import { redirect } from "next/navigation"
import { COOKIE_APERCU, COOKIE_INVITE, COOKIE_NOM, verifierSession } from "@/lib/auth"
import { filtrerBranche, type CoteBranche } from "@/lib/branche"
import { chargerArbre, type ChargementArbre } from "@/lib/donnees/charger"
import { coteSession } from "@/lib/partages"

export type ContexteNavigation = {
  proprietaire: boolean
  apercu: CoteBranche | null
  brancheInvite: CoteBranche | null
}

function lireApercu(valeur: string | undefined): CoteBranche | null {
  return valeur === "paternel" || valeur === "maternel" ? valeur : null
}

export async function lireAcces(): Promise<ContexteNavigation> {
  const store = await cookies()
  const proprietaire = await verifierSession(store.get(COOKIE_NOM)?.value, process.env.SITE_PASSWORD)
  if (proprietaire) {
    return { proprietaire: true, apercu: lireApercu(store.get(COOKIE_APERCU)?.value), brancheInvite: null }
  }
  const brancheInvite = await coteSession(store.get(COOKIE_INVITE)?.value)
  if (!brancheInvite) redirect("/login")
  return { proprietaire: false, apercu: null, brancheInvite }
}

export async function exigerProprietaire(): Promise<ContexteNavigation> {
  const acces = await lireAcces()
  if (!acces.proprietaire) redirect("/")
  return acces
}

export async function chargerArbreCourant(): Promise<ChargementArbre & { acces: ContexteNavigation }> {
  const [acces, chargement] = await Promise.all([lireAcces(), chargerArbre()])
  if (!chargement.ok) return { ...chargement, acces }
  const cote = acces.brancheInvite ?? acces.apercu
  const arbre = cote ? filtrerBranche(chargement.arbre, cote) : chargement.arbre
  return { ...chargement, arbre, acces }
}
