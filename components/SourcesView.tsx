"use client"

import Link from "next/link"
import { useMemo, useState } from "react"
import { CarteSource } from "@/components/CarteSource"
import { EnteteSite } from "@/components/EnteteSite"
import type { RoleAcces } from "@/lib/auth"
import { romain } from "@/lib/romain"
import { metadonneesSource } from "@/lib/sources"
import {
  DEPOT_INCONNU,
  bilanSources,
  filtrerRegistre,
  type FiltresRegistre,
} from "@/lib/sources-registre"
import type { Arbre } from "@/lib/types"

export function SourcesView({
  arbre,
  role = "proprietaire",
}: {
  arbre: Arbre
  role?: RoleAcces
}) {
  const bilan = useMemo(() => bilanSources(arbre), [arbre])

  const [filtres, setFiltres] = useState<FiltresRegistre>({
    recherche: "",
    type: "",
    depot: "",
    image: false,
    lien: false,
    generation: "",
  })

  const typesDisponibles = useMemo(
    () =>
      [...new Set(bilan.citations.map(({ source }) => metadonneesSource(source).type))].sort((a, b) =>
        a.localeCompare(b, "fr"),
      ),
    [bilan.citations],
  )

  const depotsDisponibles = useMemo(
    () =>
      [...new Set(bilan.citations.map(({ source }) => metadonneesSource(source).depot ?? DEPOT_INCONNU))].sort(
        (a, b) => a.localeCompare(b, "fr"),
      ),
    [bilan.citations],
  )

  const citationsFiltrees = useMemo(
    () => filtrerRegistre(bilan.citations, filtres),
    [bilan.citations, filtres],
  )

  return (
    <div>
      <EnteteSite role={role} />

      <main className="page-sources">
        <header className="sources-entete">
          <h1 className="sources-titre">Registre des sources et preuves</h1>
          <p className="sources-intro">
            Inventaire intégral des actes d&apos;état civil, registres paroissiaux, fiches matricules et index vérifiés.
          </p>
        </header>

        <section className="sources-bilan-grille" aria-label="Bilan documentaire">
          <div className="sources-carte-bilan">
            <span className="sources-bilan-nombre">{bilan.citations.length}</span>
            <span className="sources-bilan-texte">références d&apos;archives distinctes</span>
          </div>
          <div className="sources-carte-bilan">
            <span className="sources-bilan-nombre">{bilan.statuts.prouve}</span>
            <span className="sources-bilan-texte">personnes prouvées par acte</span>
          </div>
          <div className="sources-carte-bilan">
            <span className="sources-bilan-nombre">{bilan.images}</span>
            <span className="sources-bilan-texte">copies numérisées consultables</span>
          </div>
          <div className="sources-carte-bilan">
            <span className="sources-bilan-nombre">{bilan.liens}</span>
            <span className="sources-bilan-texte">liens vers registres en ligne</span>
          </div>
        </section>

        <div className="sources-deux-colonnes">
          <section className="sources-encadre">
            <h2>Couverture de la lignée directe</h2>
            {bilan.couverture.map((c) => (
              <div key={c.generation} className="couverture-ligne">
                <span>Génération {romain(c.generation)}</span>
                <span style={{ color: "var(--encre-douce)" }}>
                  {c.trouves} / {c.possibles} identifiés · <strong>{c.avecArchive}</strong> avec archive
                </span>
              </div>
            ))}
          </section>

          <section className="sources-encadre">
            <h2>Pistes prioritaires en lignée directe</h2>
            {bilan.pistes.length === 0 ? (
              <p className="fiche-vide">Toute la lignée connue dispose d&apos;un acte vérifié.</p>
            ) : (
              <ul style={{ margin: 0, paddingLeft: "1.1rem", fontSize: "0.87rem" }}>
                {bilan.pistes.slice(0, 8).map((piste) => (
                  <li key={piste.id} style={{ margin: "0.28rem 0" }}>
                    <Link href={`/?personne=${encodeURIComponent(piste.id)}`} className="lien-retour-arbre">
                      {piste.nom}
                    </Link>{" "}
                    <span style={{ color: "var(--encre-douce)" }}>
                      (Gén. {romain(piste.generation)} —{" "}
                      {piste.sansArchive ? "acte primaire à rattacher" : "filiation probable à consolider"})
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        <section className="sources-filtres" aria-label="Filtrer le registre">
          <input
            type="search"
            placeholder="Rechercher une commune, cote, nom, année…"
            value={filtres.recherche}
            onChange={(e) => setFiltres((f) => ({ ...f, recherche: e.target.value }))}
          />

          <select
            aria-label="Type de document"
            value={filtres.type}
            onChange={(e) => setFiltres((f) => ({ ...f, type: e.target.value }))}
          >
            <option value="">Tous types d&apos;actes</option>
            {typesDisponibles.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>

          <select
            aria-label="Dépôt d'archives"
            value={filtres.depot}
            onChange={(e) => setFiltres((f) => ({ ...f, depot: e.target.value }))}
          >
            <option value="">Tous dépôts</option>
            {depotsDisponibles.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>

          <label style={{ display: "inline-flex", alignItems: "center", gap: "0.3rem", fontSize: "0.85rem" }}>
            <input
              type="checkbox"
              checked={filtres.image}
              onChange={(e) => setFiltres((f) => ({ ...f, image: e.target.checked }))}
            />
            Avec copie numérisée
          </label>

          <label style={{ display: "inline-flex", alignItems: "center", gap: "0.3rem", fontSize: "0.85rem" }}>
            <input
              type="checkbox"
              checked={filtres.lien}
              onChange={(e) => setFiltres((f) => ({ ...f, lien: e.target.checked }))}
            />
            Avec lien en ligne
          </label>
        </section>

        <ul className="sources-registre-liste">
          {citationsFiltrees.map((citation, idx) => (
            <li key={idx} className="sources-citation">
              <CarteSource source={citation.source} />
              <div className="sources-citation-personnes">
                <span style={{ color: "var(--encre-effacee)" }}>Personnes citées :</span>
                {citation.personnes.map((p) => (
                  <Link
                    key={p.id}
                    href={`/?personne=${encodeURIComponent(p.id)}`}
                    className="lien-retour-arbre"
                  >
                    {p.nom} (Gén. {romain(p.generation)})
                  </Link>
                ))}
              </div>
            </li>
          ))}
        </ul>
      </main>
    </div>
  )
}
