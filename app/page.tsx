import { ArbreIndisponible } from "@/components/ArbreIndisponible"
import { ArbreView } from "@/components/ArbreView"
import { chargerArbreCourant } from "@/lib/acces"
import { CONFIG_FAMILLE } from "@/lib/config-famille"
import { chargerNotePrivee } from "@/lib/donnees/charger"

export const dynamic = "force-dynamic"

export default async function PageAccueil({
  searchParams,
}: {
  searchParams: Promise<{ personne?: string }>
}) {
  const [{ personne }, chargement] = await Promise.all([searchParams, chargerArbreCourant()])
  const role = chargement.acces.proprietaire ? "proprietaire" : "invite"

  if (!chargement.ok) {
    return <ArbreIndisponible role={role} />
  }

  const notePriveeRacine =
    chargement.acces.proprietaire && !chargement.acces.apercu
      ? await chargerNotePrivee(CONFIG_FAMILLE.idRacineDefaut)
      : null

  return (
    <ArbreView
      arbre={chargement.arbre}
      personneInitiale={personne ?? null}
      notePriveeRacine={notePriveeRacine}
      role={role}
    />
  )
}
