"use client"

import { useRouter } from "next/navigation"
import { useState, type FormEvent } from "react"
import type { CoteBranche } from "@/lib/branche"
import type { Invitation } from "@/lib/partages"

export function Partages({
  invitationsInitiales,
  persistanceActive,
  apercuActuel,
}: {
  invitationsInitiales: Invitation[]
  persistanceActive: boolean
  apercuActuel: CoteBranche | null
}) {
  const router = useRouter()
  const [invitations, setInvitations] = useState<Invitation[]>(invitationsInitiales)
  const [nom, setNom] = useState("")
  const [cote, setCote] = useState<CoteBranche>("paternel")
  const [chargement, setChargement] = useState(false)
  const [erreur, setErreur] = useState<string | null>(null)
  const [nouvelleInvitation, setNouvelleInvitation] = useState<{
    lien: string
    code: string
    nom: string
  } | null>(null)

  async function creer(e: FormEvent) {
    e.preventDefault()
    if (!nom.trim()) return
    setChargement(true)
    setErreur(null)
    setNouvelleInvitation(null)
    try {
      const res = await fetch("/api/partages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nom: nom.trim(), cote }),
      })
      const data = (await res.json()) as {
        ok?: boolean
        erreur?: string
        invitation?: Invitation
        token?: string
        code?: string
      }
      if (!res.ok || !data.ok || !data.invitation || !data.token || !data.code) {
        setErreur(data.erreur ?? "Impossible de créer cette invitation.")
        return
      }
      const origine = typeof window !== "undefined" ? window.location.origin : ""
      setInvitations((prev) => [data.invitation!, ...prev])
      setNouvelleInvitation({
        lien: `${origine}/invitation?token=${encodeURIComponent(data.token)}`,
        code: data.code,
        nom: data.invitation.nom,
      })
      setNom("")
    } catch {
      setErreur("Erreur réseau lors de la création de l'invitation.")
    } finally {
      setChargement(false)
    }
  }

  async function revoquer(id: string) {
    const res = await fetch(`/api/partages?id=${encodeURIComponent(id)}`, { method: "DELETE" })
    if (res.ok) {
      setInvitations((prev) =>
        prev.map((inv) => (inv.id === id ? { ...inv, revoqueeLe: new Date().toISOString(), actives: 0 } : inv)),
      )
    }
  }

  async function changerApercu(cible: CoteBranche | null) {
    await fetch("/api/apercu", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ cote: cible }),
    })
    router.refresh()
  }

  return (
    <main className="partages-conteneur">
      <header className="partages-entete">
        <h1>Partages d&apos;invités</h1>
        <p>
          Créez un accès en lecture seule limité au côté paternel ou maternel, protégé par un lien
          unique et un code secret à 8 chiffres.
        </p>
      </header>

      {!persistanceActive && (
        <p className="partages-alerte">
          Mode local sans base PostgreSQL : configurez <code>DATABASE_URL</code> pour persister et
          activer les invitations d&apos;invités.
        </p>
      )}

      <section className="partages-formulaire" aria-label="Aperçu d'une branche invitée">
        <h2>Prévisualiser le point de vue invité</h2>
        <p style={{ marginTop: 0, color: "var(--encre-douce)", fontSize: "0.94rem" }}>
          Vérifiez exactement les fiches et archives visibles pour chaque branche avant d&apos;envoyer une invitation.
        </p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
          {(
            [
              [null, "Vue propriétaire complète"],
              ["paternel", "Aperçu côté paternel"],
              ["maternel", "Aperçu côté maternel"],
            ] as const
          ).map(([valeur, libelle]) => (
            <button
              key={valeur ?? "complet"}
              type="button"
              className="bouton-fiche"
              data-actif={apercuActuel === valeur ? "true" : "false"}
              onClick={() => changerApercu(valeur)}
            >
              {libelle}
            </button>
          ))}
        </div>
      </section>

      <section className="partages-formulaire" aria-label="Créer une invitation">
        <h2>Nouvelle invitation</h2>
        <form onSubmit={creer}>
          <div className="partages-grille-form">
            <label className="partages-champ">
              <span>Destinataire</span>
              <input
                type="text"
                placeholder="Ex. Cousine Jeanne"
                value={nom}
                onChange={(e) => setNom(e.target.value)}
                disabled={!persistanceActive || chargement}
                required
              />
            </label>

            <label className="partages-champ">
              <span>Périmètre autorisé</span>
              <select
                value={cote}
                onChange={(e) => setCote(e.target.value as CoteBranche)}
                disabled={!persistanceActive || chargement}
              >
                <option value="paternel">Côté paternel uniquement</option>
                <option value="maternel">Côté maternel uniquement</option>
              </select>
            </label>

            <button
              type="submit"
              className="bouton-primaire"
              disabled={!persistanceActive || chargement || !nom.trim()}
            >
              {chargement ? "Création…" : "Générer"}
            </button>
          </div>
        </form>

        {erreur && <p className="login-erreur">{erreur}</p>}

        {nouvelleInvitation && (
          <div className="partages-lien-cree" role="status">
            <strong>Invitation créée pour {nouvelleInvitation.nom} (affichée une seule fois) :</strong>
            <div>
              Lien : <code>{nouvelleInvitation.lien}</code>
            </div>
            <div>
              Code à 8 chiffres : <code>{nouvelleInvitation.code}</code>
            </div>
          </div>
        )}
      </section>

      <section aria-label="Invitations émises">
        <div className="partages-liste">
          {invitations.length === 0 ? (
            <p className="sources-vide">Aucune invitation enregistrée.</p>
          ) : (
            invitations.map((inv) => (
              <div key={inv.id} className="partages-ligne">
                <div>
                  <div className="partages-ligne-titre">{inv.nom}</div>
                  <div className="partages-ligne-meta">
                    Côté {inv.cote} · Créée le{" "}
                    {new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium" }).format(
                      new Date(inv.creeLe),
                    )}
                    {inv.revoqueeLe
                      ? " · Révoquée"
                      : ` · ${inv.actives} ${inv.actives > 1 ? "sessions actives" : "session active"}`}
                  </div>
                </div>

                {!inv.revoqueeLe && (
                  <button
                    type="button"
                    className="bouton-fiche"
                    onClick={() => revoquer(inv.id)}
                  >
                    Révoquer
                  </button>
                )}
              </div>
            ))
          )}
        </div>
      </section>
    </main>
  )
}
