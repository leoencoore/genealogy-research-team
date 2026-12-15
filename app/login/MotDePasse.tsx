"use client"

import { useRouter } from "next/navigation"
import { useState } from "react"
import { IconeOeil } from "@/components/Icones"

export function MotDePasse({ suite }: { suite?: string }) {
  const router = useRouter()
  const [motDePasse, setMotDePasse] = useState("")
  const [visible, setVisible] = useState(false)
  const [erreur, setErreur] = useState<string | null>(null)
  const [enCours, setEnCours] = useState(false)

  async function soumettre(e: React.FormEvent) {
    e.preventDefault()
    if (!motDePasse || enCours) return
    setEnCours(true)
    setErreur(null)
    try {
      const rep = await fetch("/api/login", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ motDePasse }),
      })
      if (rep.ok) {
        const destination = suite && suite.startsWith("/") && !suite.startsWith("//") ? suite : "/"
        router.push(destination)
        router.refresh()
      } else {
        const json = await rep.json().catch(() => ({}))
        setErreur(json.erreur ?? "Mot de passe incorrect.")
      }
    } catch {
      setErreur("Impossible de vérifier le mot de passe.")
    } finally {
      setEnCours(false)
    }
  }

  return (
    <form onSubmit={soumettre}>
      <div className="connexion-champ-wrap">
        <input
          type={visible ? "text" : "password"}
          className="connexion-champ"
          placeholder="Mot de passe familial"
          aria-label="Mot de passe familial"
          autoComplete="current-password"
          value={motDePasse}
          onChange={(e) => setMotDePasse(e.target.value)}
        />
        <button
          type="button"
          className="connexion-oeil"
          aria-label={visible ? "Masquer le mot de passe" : "Afficher le mot de passe"}
          onClick={() => setVisible((v) => !v)}
        >
          <IconeOeil ouvert={visible} />
        </button>
      </div>

      {erreur && <p className="connexion-erreur">{erreur}</p>}

      <button type="submit" className="connexion-bouton" disabled={!motDePasse || enCours}>
        {enCours ? "Vérification…" : "Ouvrir le registre"}
      </button>
    </form>
  )
}
