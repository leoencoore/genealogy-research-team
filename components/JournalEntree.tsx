"use client"

import Link from "next/link"
import { useState } from "react"
import { phraseComptes } from "@/lib/donnees/comptes"
import type { EntreeJournal } from "@/lib/donnees/modele"

function extraireId(libelle: string): { nom: string; id: string | null } {
  const m = libelle.match(/^(.+?)\s*\(([^()]+)\)$/)
  if (!m) return { nom: libelle, id: null }
  return { nom: m[1].trim(), id: m[2].trim() }
}

export function JournalEntree({ entree }: { entree: EntreeJournal }) {
  const [ouvert, setOuvert] = useState(false)
  const dateFormatee = new Intl.DateTimeFormat("fr-FR", {
    dateStyle: "long",
    timeStyle: "short",
  }).format(new Date(entree.quand))

  const details = entree.details
  const resumeComptes = details ? phraseComptes(details) : null
  const aDetails =
    details != null &&
    details.personnes.ajoutees.length +
      details.personnes.modifiees.length +
      details.personnes.supprimees.length +
      details.unions.ajoutees.length +
      details.unions.modifiees.length +
      details.unions.supprimees.length +
      details.fratries.ajoutees.length +
      details.fratries.modifiees.length +
      details.fratries.supprimees.length >
      0

  return (
    <li className="journal-carte">
      <div className="journal-carte-entete">
        <span className="journal-date">{dateFormatee}</span>
        <span className="journal-date">{entree.parQui}</span>
      </div>

      <h2 className="journal-resume">{entree.quoi}</h2>

      {details && (
        <div className="journal-compteurs">
          <span className="journal-puce">{details.apres.personnes} personnes au total</span>
          {resumeComptes && <span className="journal-puce">{resumeComptes}</span>}
          {details.notePriveeModifiee && (
            <span className="journal-puce">Note privée mise à jour</span>
          )}
        </div>
      )}

      {aDetails && details && (
        <div className="journal-details">
          <button
            type="button"
            className="bouton-fiche"
            onClick={() => setOuvert((v) => !v)}
            aria-expanded={ouvert}
          >
            {ouvert ? "Masquer le détail des fiches" : "Voir les fiches concernées"}
          </button>

          {ouvert && (
            <ul className="journal-changements">
              {details.personnes.ajoutees.map((lib) => {
                const { nom, id } = extraireId(lib)
                return (
                  <li key={`add-${lib}`}>
                    Ajout de{" "}
                    {id ? (
                      <Link href={`/?personne=${encodeURIComponent(id)}`} className="lien-retour-arbre">
                        {nom}
                      </Link>
                    ) : (
                      nom
                    )}
                  </li>
                )
              })}
              {details.personnes.modifiees.map((lib) => {
                const { nom, id } = extraireId(lib)
                return (
                  <li key={`mod-${lib}`}>
                    Mise à jour de{" "}
                    {id ? (
                      <Link href={`/?personne=${encodeURIComponent(id)}`} className="lien-retour-arbre">
                        {nom}
                      </Link>
                    ) : (
                      nom
                    )}
                  </li>
                )
              })}
              {details.unions.ajoutees.map((id) => (
                <li key={`uadd-${id}`}>Union ajoutée : {id}</li>
              ))}
              {details.unions.modifiees.map((id) => (
                <li key={`umod-${id}`}>Union mise à jour : {id}</li>
              ))}
            </ul>
          )}
        </div>
      )}
    </li>
  )
}
