import { Sceau } from "@/components/Sceau"
import { CONFIG_FAMILLE } from "@/lib/config-famille"
import { MotDePasse } from "./MotDePasse"
import "./connexion.css"

export default async function PageConnexion({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const params = await searchParams
  const s = params.suite
  const suite = Array.isArray(s) ? s[0] : s

  return (
    <main className="page-connexion">
      <div className="carte-connexion">
        <Sceau className="connexion-sceau" />
        <h1 className="connexion-titre">Archives familiales</h1>
        <p className="connexion-soustitre">
          {CONFIG_FAMILLE.sousTitreFamille} — consultation privée sur invitation ou mot de passe.
        </p>

        <MotDePasse suite={suite} />

        <p className="connexion-note">
          Les données et copies d&apos;actes ne sont indexées par aucun moteur de recherche.
        </p>
      </div>
    </main>
  )
}
