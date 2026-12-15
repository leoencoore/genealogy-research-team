"use client"

import Link from "next/link"
import { IconeFermer } from "@/components/Icones"
import { datesCourtes } from "@/lib/afficher"
import type { OccurrenceCarte } from "@/lib/carte/lieux-carte"
import { idsHomonymes, nomDistingue } from "@/lib/homonymes"
import { romain } from "@/lib/romain"
import type { Arbre } from "@/lib/types"

const LIBELLE_TYPE = {
  naissance: "Naissance",
  mariage: "Mariage",
  deces: "Décès",
} as const

export function FicheCommune({
  titre,
  sousTitre,
  occurrences,
  arbre,
  onFermer,
}: {
  titre: string
  sousTitre?: string
  occurrences: readonly OccurrenceCarte[]
  arbre: Arbre
  onFermer: () => void
}) {
  const homonymes = idsHomonymes(arbre.personnes)
  const parId = new Map(arbre.personnes.map((p) => [p.id, p]))

  const parPersonne = new Map<string, OccurrenceCarte[]>()
  for (const occ of occurrences) {
    const l = parPersonne.get(occ.personneId) ?? []
    l.push(occ)
    parPersonne.set(occ.personneId, l)
  }

  const fiches = [...parPersonne.entries()]
    .map(([id, occs]) => ({ personne: parId.get(id), occs }))
    .filter((f): f is { personne: NonNullable<typeof f.personne>; occs: OccurrenceCarte[] } => Boolean(f.personne))
    .sort((a, b) => a.personne.generation - b.personne.generation || a.personne.ordre - b.personne.ordre)

  return (
    <article className="fiche-commune" aria-label={`Détail géographique : ${titre}`}>
      <header className="fiche-commune-entete">
        <div>
          <h2 className="fiche-commune-titre">{titre}</h2>
          {sousTitre && <p className="fiche-commune-meta">{sousTitre}</p>}
          <p className="fiche-commune-meta">
            {fiches.length} {fiches.length > 1 ? "personnes rattachées" : "personne rattachée"} ·{" "}
            {occurrences.length} {occurrences.length > 1 ? "événements" : "événement"}
          </p>
        </div>

        <button
          type="button"
          className="panneau-fermer"
          aria-label="Fermer le détail du lieu"
          onClick={onFermer}
        >
          <IconeFermer taille={15} />
        </button>
      </header>

      <ul className="fiche-commune-liste">
        {fiches.map(({ personne, occs }) => (
          <li key={personne.id} className="fiche-commune-personne">
            <div style={{ display: "flex", justifyContent: "space-between", gap: "0.5rem", alignItems: "baseline" }}>
              <Link href={`/?personne=${encodeURIComponent(personne.id)}`} className="lien-retour-arbre">
                <strong>{nomDistingue(personne, homonymes)}</strong>
              </Link>
              <span style={{ fontSize: "0.78rem", color: "var(--encre-effacee)" }}>
                Gén. {romain(personne.generation)} · {datesCourtes(personne)}
              </span>
            </div>
            <div style={{ marginTop: "0.28rem", fontSize: "0.82rem", color: "var(--encre-douce)" }}>
              {occs
                .map((o) => `${LIBELLE_TYPE[o.type]}${o.annee ? ` (${o.annee})` : ""} — ${o.commune}`)
                .join(" · ")}
            </div>
          </li>
        ))}
      </ul>
    </article>
  )
}
