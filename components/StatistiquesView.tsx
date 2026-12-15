"use client"

import Link from "next/link"
import { useMemo, useState } from "react"
import { EnteteSite } from "@/components/EnteteSite"
import { Info } from "@/components/Info"
import type { RoleAcces } from "@/lib/auth"
import { CONFIG_FAMILLE } from "@/lib/config-famille"
import { idsHomonymes, nomDistingue } from "@/lib/homonymes"
import {
  calculerStatistiques,
  type FiltresStatistiques,
} from "@/lib/professions/analyser"
import { CATEGORIES, type IdCategorie } from "@/lib/professions/dictionnaire"
import { romain } from "@/lib/romain"
import type { Arbre } from "@/lib/types"

export function StatistiquesView({
  arbre,
  filtresInitiaux,
  role = "proprietaire",
}: {
  arbre: Arbre
  filtresInitiaux: FiltresStatistiques
  role?: RoleAcces
}) {
  const [filtres, setFiltres] = useState<FiltresStatistiques>(filtresInitiaux)
  const stats = useMemo(() => calculerStatistiques(arbre, filtres), [arbre, filtres])
  const homonymes = useMemo(() => idsHomonymes(arbre.personnes), [arbre.personnes])

  const maxParGeneration = Math.max(
    1,
    ...stats.generations.map((g) => g.renseignees + g.nonRenseignees),
  )

  return (
    <div>
      <EnteteSite role={role} />

      <main className="page-statistiques">
        <header className="stats-entete">
          <h1 className="stats-titre">Métiers et trajectoires sociales</h1>
          <p className="stats-intro">
            Lecture croisée des professions relevées dans les actes d&apos;état civil, les registres paroissiaux et les
            matricules militaires.
          </p>
        </header>

        <section className="stats-filtres" aria-label="Filtres statistiques">
          {(["toutes", "lignee", "sang"] as const).map((p) => (
            <button
              key={p}
              type="button"
              data-actif={filtres.perimetre === p ? "true" : "false"}
              onClick={() => setFiltres((f) => ({ ...f, perimetre: p }))}
            >
              {p === "toutes" ? "Tout l'arbre" : p === "lignee" ? "Lignée directe" : "Lien de sang"}
            </button>
          ))}

          <Info label="Explication des périmètres">
            La lignée directe retient {CONFIG_FAMILLE.prenomRacine} et ses ascendants directs. Le périmètre « Lien de
            sang » inclut aussi les fratries et oncles/tantes, en écartant les conjoints rapportés.
          </Info>

          <select
            aria-label="Filtrer par sexe"
            value={filtres.sexe}
            onChange={(e) => setFiltres((f) => ({ ...f, sexe: e.target.value as FiltresStatistiques["sexe"] }))}
          >
            <option value="tous">Femmes et hommes</option>
            <option value="femme">Femmes</option>
            <option value="homme">Hommes</option>
          </select>

          <select
            aria-label="Filtrer par génération"
            value={filtres.generation ?? ""}
            onChange={(e) =>
              setFiltres((f) => ({ ...f, generation: e.target.value ? Number(e.target.value) : null }))
            }
          >
            <option value="">Toutes générations</option>
            {stats.generationsDisponibles.map((g) => (
              <option key={g} value={g}>
                Génération {romain(g)}
              </option>
            ))}
          </select>

          <select
            aria-label="Filtrer par famille de métiers"
            value={filtres.categorie ?? ""}
            onChange={(e) =>
              setFiltres((f) => ({ ...f, categorie: (e.target.value || null) as IdCategorie | null, metier: null }))
            }
          >
            <option value="">Toutes familles de métiers</option>
            {CATEGORIES.map((c) => (
              <option key={c.id} value={c.id}>
                {c.libelle}
              </option>
            ))}
          </select>

          {(filtres.perimetre !== "toutes" ||
            filtres.sexe !== "tous" ||
            filtres.generation != null ||
            filtres.categorie != null ||
            filtres.metier != null ||
            filtres.lieu != null) && (
            <button
              type="button"
              onClick={() =>
                setFiltres({
                  perimetre: "toutes",
                  sexe: "tous",
                  generation: null,
                  categorie: null,
                  metier: null,
                  lieu: null,
                })
              }
            >
              Réinitialiser
            </button>
          )}
        </section>

        <section className="stats-compteurs" aria-label="Chiffres clés">
          <div className="stats-carte-chiffre">
            <span className="stats-chiffre-valeur">{stats.renseignees}</span>
            <span className="stats-chiffre-libelle">
              personnes avec métier connu sur {stats.retenues} ({stats.couverture} %)
            </span>
          </div>
          <div className="stats-carte-chiffre">
            <span className="stats-chiffre-valeur">{stats.metiersDistincts}</span>
            <span className="stats-chiffre-libelle">métiers canoniques recensés</span>
          </div>
          <div className="stats-carte-chiffre">
            <span className="stats-chiffre-valeur">{stats.categoriesPresentes}</span>
            <span className="stats-chiffre-libelle">familles socio-professionnelles</span>
          </div>
          <div className="stats-carte-chiffre">
            <span className="stats-chiffre-valeur">{stats.lieux.length}</span>
            <span className="stats-chiffre-libelle">bassins géographiques représentés</span>
          </div>
        </section>

        <div className="stats-grille-blocs">
          <section className="stats-bloc">
            <h2 className="stats-bloc-titre">Familles de métiers</h2>
            {stats.categories.length === 0 ? (
              <p className="fiche-vide">Aucune profession renseignée dans ce périmètre.</p>
            ) : (
              stats.categories.map((cat) => (
                <div key={cat.id} className="barre-famille-ligne">
                  <div className="barre-famille-entete">
                    <button
                      type="button"
                      className="lien-personne"
                      onClick={() =>
                        setFiltres((f) => ({ ...f, categorie: f.categorie === cat.id ? null : cat.id }))
                      }
                    >
                      {cat.libelle}
                    </button>
                    <span>
                      {cat.personnes} ({cat.part} %)
                    </span>
                  </div>
                  <div className="barre-famille-fond">
                    <div
                      className="barre-famille-rempli"
                      style={{ width: `${Math.max(4, cat.part)}%`, background: cat.couleur }}
                    />
                  </div>
                </div>
              ))
            )}
          </section>

          <section className="stats-bloc">
            <h2 className="stats-bloc-titre">Évolution par génération</h2>
            <div className="colonnes-generations">
              {stats.generations.map((col) => {
                const total = col.renseignees + col.nonRenseignees
                const hTotale = Math.max(18, Math.round((total / maxParGeneration) * 140))
                return (
                  <div key={col.generation} className="colonne-gen">
                    <div className="colonne-gen-pile" style={{ height: hTotale }}>
                      {col.segments.map((seg) => (
                        <div
                          key={seg.categorie}
                          title={`${seg.libelle} : ${seg.compte}`}
                          style={{
                            height: `${(seg.compte / Math.max(1, total)) * 100}%`,
                            background: seg.couleur,
                          }}
                        />
                      ))}
                    </div>
                    <span className="colonne-gen-label">{romain(col.generation)}</span>
                  </div>
                )
              })}
            </div>
          </section>
        </div>

        <div className="stats-grille-blocs">
          <section className="stats-bloc">
            <h2 className="stats-bloc-titre">Métiers des femmes et des hommes</h2>
            {stats.genres.map((g) => (
              <div key={g.sexe} style={{ marginBottom: "0.85rem" }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.9rem" }}>
                  <strong>{g.libelle}</strong>
                  <span style={{ color: "var(--encre-douce)" }}>
                    {g.renseignees} / {g.total} renseignées
                  </span>
                </div>
                <p style={{ margin: "0.25rem 0 0", fontSize: "0.85rem", color: "var(--encre-douce)" }}>
                  {g.principaux.length
                    ? g.principaux.map((m) => `${m.canonique} (${m.compte})`).join(" · ")
                    : "Aucun métier renseigné"}
                </p>
              </div>
            ))}
          </section>

          <section className="stats-bloc">
            <h2 className="stats-bloc-titre">Ancrage territorial des métiers</h2>
            {stats.lieux.map((lieu) => (
              <div
                key={lieu.zone}
                style={{
                  padding: "0.35rem 0",
                  borderBottom: "1px solid var(--papier-ombre)",
                  fontSize: "0.86rem",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", gap: "0.5rem" }}>
                  <button
                    type="button"
                    className="lien-personne"
                    onClick={() =>
                      setFiltres((f) => ({ ...f, lieu: f.lieu === lieu.zone ? null : lieu.zone }))
                    }
                  >
                    {lieu.zone}
                  </button>
                  <span style={{ color: "var(--encre-effacee)" }}>{lieu.renseignees} pers.</span>
                </div>
                <div style={{ color: "var(--encre-douce)", fontSize: "0.81rem", marginTop: 2 }}>
                  {lieu.principaux.map((p) => `${p.canonique} (${p.compte})`).join(", ")}
                </div>
              </div>
            ))}
          </section>
        </div>

        <section className="stats-bloc">
          <h2 className="stats-bloc-titre">Personnes retenues ({stats.fiches.length})</h2>
          <div style={{ overflowX: "auto" }}>
            <table className="stats-table-personnes">
              <thead>
                <tr>
                  <th>Personne</th>
                  <th>Gén.</th>
                  <th>Profession relevée dans les actes</th>
                  <th>Territoire</th>
                </tr>
              </thead>
              <tbody>
                {stats.fiches.map(({ personne, zone }) => (
                  <tr key={personne.id}>
                    <td>
                      <Link href={`/?personne=${encodeURIComponent(personne.id)}`} className="lien-retour-arbre">
                        {nomDistingue(personne, homonymes)}
                      </Link>
                    </td>
                    <td>{romain(personne.generation)}</td>
                    <td>{personne.profession ?? <span className="fiche-vide">non mentionnée</span>}</td>
                    <td>{zone ?? "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  )
}
