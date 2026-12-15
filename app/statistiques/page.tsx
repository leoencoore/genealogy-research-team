import { ArbreIndisponible } from "@/components/ArbreIndisponible"
import { StatistiquesView } from "@/components/StatistiquesView"
import { chargerArbreCourant } from "@/lib/acces"

export const dynamic = "force-dynamic"

export default async function PageStatistiques() {
  const chargement = await chargerArbreCourant()
  const role = chargement.acces.proprietaire ? "proprietaire" : "invite"

  if (!chargement.ok) {
    return <ArbreIndisponible role={role} message={chargement.message} />
  }

  return (
    <StatistiquesView
      arbre={chargement.arbre}
      role={role}
      filtresInitiaux={{
        perimetre: "toutes",
        sexe: "tous",
        generation: null,
        categorie: null,
        metier: null,
        lieu: null,
      }}
    />
  )
}
