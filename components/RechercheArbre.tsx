"use client"

import { useMemo, useRef, useState } from "react"
import { IconeFermer, IconeLoupe } from "@/components/Icones"
import { datesCourtes } from "@/lib/afficher"
import { idsHomonymes, nomDistingue } from "@/lib/homonymes"
import { indexArbre, rechercherPersonnes, type FiltresArbre } from "@/lib/recherche-arbre"
import { romain } from "@/lib/romain"
import type { Arbre } from "@/lib/types"

export function RechercheArbre({
  arbre,
  onChoisir,
}: {
  arbre: Arbre
  onChoisir: (id: string) => void
}) {
  const [saisie, setSaisie] = useState("")
  const [ouvert, setOuvert] = useState(false)
  const [montrerFiltres, setMontrerFiltres] = useState(false)
  const [filtres, setFiltres] = useState<FiltresArbre>({})
  const [curseur, setCurseur] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)

  const index = useMemo(() => indexArbre(arbre), [arbre])
  const homonymes = useMemo(() => idsHomonymes(arbre.personnes), [arbre.personnes])

  const aCritere = Boolean(saisie.trim() || filtres.statut || filtres.archive || filtres.famille)
  const resultats = useMemo(() => {
    const nonVides = arbre.personnes.filter((p) => !p.vide)
    if (!aCritere) return []
    return rechercherPersonnes(nonVides, saisie, index, filtres).slice(0, 18)
  }, [arbre.personnes, saisie, index, filtres, aCritere])

  function choisir(id: string) {
    onChoisir(id)
    setOuvert(false)
  }

  return (
    <div className="recherche-arbre">
      <div className="recherche-arbre-barre">
        <IconeLoupe taille={14} />
        <input
          ref={inputRef}
          type="search"
          className="recherche-arbre-input"
          placeholder="Rechercher un nom, lieu, métier…"
          aria-label="Rechercher dans l'arbre"
          value={saisie}
          onFocus={() => setOuvert(true)}
          onChange={(e) => {
            setSaisie(e.target.value)
            setCurseur(0)
            setOuvert(true)
          }}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown" && resultats.length) {
              e.preventDefault()
              setCurseur((c) => (c + 1) % resultats.length)
            } else if (e.key === "ArrowUp" && resultats.length) {
              e.preventDefault()
              setCurseur((c) => (c - 1 + resultats.length) % resultats.length)
            } else if (e.key === "Enter" && resultats[curseur]) {
              e.preventDefault()
              choisir(resultats[curseur].id)
            } else if (e.key === "Escape") {
              setOuvert(false)
            }
          }}
        />
        {saisie && (
          <button
            type="button"
            aria-label="Effacer la recherche"
            style={{ border: "none", background: "transparent", cursor: "pointer", padding: 2 }}
            onClick={() => {
              setSaisie("")
              inputRef.current?.focus()
            }}
          >
            <IconeFermer taille={12} />
          </button>
        )}
        <button
          type="button"
          className="recherche-arbre-filtre-btn"
          data-actif={Boolean(filtres.statut || filtres.archive || filtres.famille) ? "true" : "false"}
          onClick={() => {
            setMontrerFiltres((v) => !v)
            setOuvert(true)
          }}
        >
          Filtres
        </button>
      </div>

      {ouvert && (montrerFiltres || aCritere) && (
        <div className="recherche-arbre-panneau">
          {montrerFiltres && (
            <div className="recherche-filtres-grille">
              <select
                aria-label="Filtrer par statut"
                value={filtres.statut ?? ""}
                onChange={(e) => setFiltres((f) => ({ ...f, statut: e.target.value as FiltresArbre["statut"] }))}
              >
                <option value="">Tous statuts</option>
                <option value="prouve">Prouvé</option>
                <option value="probable">Probable</option>
                <option value="inconnu">Inconnu</option>
              </select>

              <select
                aria-label="Filtrer par archive"
                value={filtres.archive ?? ""}
                onChange={(e) => setFiltres((f) => ({ ...f, archive: e.target.value as FiltresArbre["archive"] }))}
              >
                <option value="">Avec / sans acte</option>
                <option value="avec">Avec archive</option>
                <option value="sans">Sans archive</option>
              </select>

              <select
                aria-label="Filtrer par branche"
                value={filtres.famille ?? ""}
                onChange={(e) => setFiltres((f) => ({ ...f, famille: e.target.value as FiltresArbre["famille"] }))}
              >
                <option value="">Toutes branches</option>
                <option value="paternel">Côté paternel</option>
                <option value="maternel">Côté maternel</option>
              </select>
            </div>
          )}

          {aCritere && resultats.length === 0 ? (
            <p className="fiche-vide" style={{ padding: "0.35rem 0.5rem" }}>
              Aucune personne ne correspond à cette recherche.
            </p>
          ) : (
            <ul className="recherche-resultats">
              {resultats.map((p, idx) => (
                <li key={p.id}>
                  <button
                    type="button"
                    className="recherche-resultat-btn"
                    data-actif={idx === curseur ? "true" : "false"}
                    onClick={() => choisir(p.id)}
                  >
                    <span className="recherche-resultat-nom">{nomDistingue(p, homonymes)}</span>
                    <span className="recherche-resultat-meta">
                      Gén. {romain(p.generation)} · {datesCourtes(p)}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  )
}
