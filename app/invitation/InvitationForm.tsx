"use client"

import { useRouter } from "next/navigation"
import { useState, type FormEvent } from "react"

export function InvitationForm({ token }: { token: string }) {
  const router = useRouter()
  const [code, setCode] = useState("")
  const [chargement, setChargement] = useState(false)
  const [erreur, setErreur] = useState<string | null>(null)

  async function soumettre(e: FormEvent) {
    e.preventDefault()
    setChargement(true)
    setErreur(null)
    try {
      const res = await fetch("/api/invitation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, code }),
      })
      const data = (await res.json()) as { ok?: boolean; erreur?: string }
      if (!res.ok || !data.ok) {
        setErreur(data.erreur ?? "Invitation invalide, révoquée ou code erroné.")
        return
      }
      router.push("/")
      router.refresh()
    } catch {
      setErreur("Impossible de contacter le serveur.")
    } finally {
      setChargement(false)
    }
  }

  return (
    <form onSubmit={soumettre}>
      <div className="connexion-champ-wrap">
        <input
          type="text"
          className="connexion-champ"
          inputMode="numeric"
          pattern="[0-9\s]{8,12}"
          placeholder="Code secret à 8 chiffres"
          aria-label="Code secret à 8 chiffres"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          required
          autoFocus
        />
      </div>

      {erreur && <p className="connexion-erreur">{erreur}</p>}

      <button type="submit" className="connexion-bouton" disabled={chargement || !code.trim()}>
        {chargement ? "Vérification…" : "Ouvrir la branche partagée"}
      </button>
    </form>
  )
}
