import { InvitationForm } from "@/app/invitation/InvitationForm"
import { Sceau } from "@/components/Sceau"
import { CONFIG_FAMILLE } from "@/lib/config-famille"

export const dynamic = "force-dynamic"

export default async function PageInvitation({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>
}) {
  const { token } = await searchParams

  return (
    <main className="page-connexion">
      <div className="carte-connexion">
        <Sceau className="connexion-sceau" />
        <h1 className="connexion-titre">Invitation familiale</h1>
        <p className="connexion-soustitre">
          {CONFIG_FAMILLE.sousTitreFamille} — accès en lecture seule à la branche partagée.
        </p>

        {!token ? (
          <p className="connexion-erreur">
            Lien d&apos;invitation incomplet : aucun jeton fourni dans l&apos;adresse.
          </p>
        ) : (
          <InvitationForm token={token} />
        )}
      </div>
    </main>
  )
}
