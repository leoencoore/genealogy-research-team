import { ArbreIndisponible } from "@/components/ArbreIndisponible"
import { CarteFrance } from "@/components/CarteFrance"
import { chargerArbreCourant } from "@/lib/acces"

export const dynamic = "force-dynamic"

export default async function PageCarte({
  searchParams,
}: {
  searchParams: Promise<{ personne?: string }>
}) {
  const [{ personne }, chargement] = await Promise.all([searchParams, chargerArbreCourant()])
  const role = chargement.acces.proprietaire ? "proprietaire" : "invite"

  if (!chargement.ok) {
    return <ArbreIndisponible role={role} />
  }

  return (
    <CarteFrance
      arbre={chargement.arbre}
      personneInitiale={personne ?? null}
      role={role}
    />
  )
}
