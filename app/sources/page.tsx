import { ArbreIndisponible } from "@/components/ArbreIndisponible"
import { SourcesView } from "@/components/SourcesView"
import { chargerArbreCourant } from "@/lib/acces"

export const dynamic = "force-dynamic"

export default async function PageSources() {
  const chargement = await chargerArbreCourant()
  const role = chargement.acces.proprietaire ? "proprietaire" : "invite"

  if (!chargement.ok) {
    return <ArbreIndisponible role={role} message={chargement.message} />
  }

  return <SourcesView arbre={chargement.arbre} role={role} />
}
