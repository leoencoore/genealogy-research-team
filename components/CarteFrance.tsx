"use client"

import { select } from "d3-selection"
import { zoom, zoomIdentity, type ZoomBehavior } from "d3-zoom"
import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { DrawerSheet } from "@/components/DrawerSheet"
import { EnteteSite } from "@/components/EnteteSite"
import { CarteChaleur } from "@/components/carte/CarteChaleur"
import { FicheCommune } from "@/components/carte/FicheCommune"
import type { RoleAcces } from "@/lib/auth"
import { CONTOURS_DEPARTEMENTS } from "@/lib/carte/contours-departements"
import { CONTOURS_PROVINCES_ITALIE } from "@/lib/carte/contours-provinces-italie"
import { CONTOURS_REGIONS } from "@/lib/carte/contours-regions"
import { CONTOURS_REGIONS_ITALIE } from "@/lib/carte/contours-regions-italie"
import { placerEtiquettes } from "@/lib/carte/etiquettes"
import { CADRE_CARTE, ECHELLE_CARTE_MAX, ECHELLE_CARTE_MIN } from "@/lib/carte/geometrie"
import { suiteSelection, type SelectionCarte } from "@/lib/carte/interaction"
import { provinceParCode, regionItalieParCode } from "@/lib/carte/italie"
import type { TypeEvenementCarte } from "@/lib/carte/lieux-carte"
import { mesuresPastille, pastilleLisibleSur, regrouperPastilles } from "@/lib/carte/pastilles"
import { detailZone, palier, preparerCarte } from "@/lib/carte/preparer"
import { regionParCode } from "@/lib/carte/regions"
import { nomDepartement } from "@/lib/lieux"
import { romain } from "@/lib/romain"
import type { Arbre } from "@/lib/types"

function teinteChoro(compte: number, max: number): string {
  if (compte <= 0 || max <= 0) return "#f7f1e5"
  const t = Math.pow(compte / max, 0.55)
  const r = Math.round(240 - t * 98)
  const g = Math.round(226 - t * 124)
  const b = Math.round(202 - t * 118)
  return `rgb(${r}, ${g}, ${b})`
}

export function CarteFrance({
  arbre,
  personneInitiale,
  role = "proprietaire",
}: {
  arbre: Arbre
  personneInitiale?: string | null
  role?: RoleAcces
}) {
  const [perimetre, setPerimetre] = useState<"toutes" | "lignee" | "sang">("toutes")
  const [types, setTypes] = useState<Set<TypeEvenementCarte>>(
    () => new Set<TypeEvenementCarte>(["naissance", "mariage", "deces"]),
  )
  const [generation, setGeneration] = useState<number | null>(null)
  const [afficherChaleur, setAfficherChaleur] = useState(false)
  const [selection, setSelection] = useState<SelectionCarte>({ type: "aucune" })
  const [estMobile, setEstMobile] = useState(false)

  const sceneRef = useRef<HTMLDivElement>(null)
  const svgRef = useRef<SVGSVGElement>(null)
  const zoomRef = useRef<ZoomBehavior<SVGSVGElement, unknown> | null>(null)
  const [taille, setTaille] = useState({ w: 1000, h: 700 })
  const [vue, setVue] = useState({ x: 0, y: 0, k: 1 })

  useEffect(() => {
    function maj() {
      setEstMobile(window.innerWidth <= 820)
    }
    maj()
    window.addEventListener("resize", maj)
    return () => window.removeEventListener("resize", maj)
  }, [])

  useEffect(() => {
    const el = sceneRef.current
    if (!el) return
    const obs = new ResizeObserver((entries) => {
      const r = entries[0]?.contentRect
      if (r && r.width > 0 && r.height > 0) setTaille({ w: r.width, h: r.height })
    })
    obs.observe(el)
    return () => obs.disconnect()
  }, [])

  useEffect(() => {
    const svg = svgRef.current
    if (!svg) return
    const zb = zoom<SVGSVGElement, unknown>()
      .scaleExtent([ECHELLE_CARTE_MIN, ECHELLE_CARTE_MAX])
      .on("zoom", (event) => {
        const { x, y, k } = event.transform
        setVue({ x, y, k })
      })
    zoomRef.current = zb
    select(svg).call(zb)
  }, [])

  const appliquerVue = useCallback((cible: { x: number; y: number; k: number }) => {
    const svg = svgRef.current
    const zb = zoomRef.current
    if (svg && zb) {
      select(svg).call(zb.transform, zoomIdentity.translate(cible.x, cible.y).scale(cible.k))
    } else {
      setVue(cible)
    }
  }, [])

  const donnees = useMemo(
    () => preparerCarte(arbre, { perimetre, types, generation }),
    [arbre, perimetre, types, generation],
  )

  useEffect(() => {
    if (!personneInitiale) return
    const commune = donnees.communes.find((c) => c.personnesIds.includes(personneInitiale))
    if (commune) {
      setSelection({ type: "commune", cle: commune.cle })
    }
  }, [personneInitiale, donnees.communes])

  const niveau = palier(vue.k)

  const maxZone = useMemo(() => {
    const map = niveau === "regions" ? donnees.parRegion : donnees.parDepartement
    let m = 0
    for (const liste of map.values()) {
      const n = new Set(liste.map((o) => o.personneId)).size
      if (n > m) m = n
    }
    return m
  }, [niveau, donnees.parRegion, donnees.parDepartement])

  const pastilles = useMemo(() => {
    const distancePx = niveau === "communes" ? 22 : 34
    return regrouperPastilles(
      donnees.communes.map((c) => ({
        id: c.cle,
        libelle: c.commune,
        x: c.x,
        y: c.y,
        compte: c.personnesIds.length,
      })),
      vue.k,
      distancePx,
    )
  }, [donnees.communes, vue.k, niveau])

  const etiquettes = useMemo(() => {
    if (vue.k < 1.5) return []
    return placerEtiquettes(
      pastilles
        .filter((p) => p.membres.length === 1)
        .map((p) => ({
          id: p.id,
          texte: p.libelle,
          x: p.x,
          y: p.y,
          poids: p.compte,
          prioritaire: selection.type === "commune" && selection.cle === p.id,
        })),
      vue.k,
    )
  }, [pastilles, vue.k, selection])

  const detailSelection = useMemo(() => {
    if (selection.type === "commune") {
      const c = donnees.communes.find((item) => item.cle === selection.cle)
      if (!c) return null
      return {
        titre: c.commune,
        sousTitre: c.zoneNom,
        occurrences: c.occurrences,
      }
    }
    if (selection.type === "zone") {
      if (selection.code === "HORS") {
        return {
          titre: "Outre-mer et autres territoires",
          sousTitre: "Événements hors France métropolitaine et Italie",
          occurrences: donnees.horsCarte,
        }
      }
      const code = selection.code
      let nom = code
      if (code.startsWith("IT-")) {
        const prov = provinceParCode(code)
        const reg = regionItalieParCode(code)
        nom = prov ? `${prov.nom} (Italie)` : reg ? `${reg.nom} (Italie)` : "Italie"
      } else {
        nom = nomDepartement(code) ?? regionParCode(code)?.nom ?? code
      }
      const z = detailZone(code, nom, donnees.occurrences)
      if (!z.occurrences.length) return null
      return {
        titre: z.nom,
        sousTitre: `${z.communes.length} ${z.communes.length > 1 ? "communes" : "commune"}`,
        occurrences: z.occurrences,
      }
    }
    return null
  }, [selection, donnees])

  const generationsDisponibles = useMemo(
    () => [...new Set(arbre.personnes.filter((p) => !p.vide).map((p) => p.generation))].sort((a, b) => a - b),
    [arbre.personnes],
  )

  function basculerType(t: TypeEvenementCarte) {
    setTypes((prev) => {
      const next = new Set(prev)
      if (next.has(t)) {
        if (next.size > 1) next.delete(t)
      } else {
        next.add(t)
      }
      return next
    })
  }

  return (
    <div className="page-carte">
      <EnteteSite role={role} />

      <div className="carte-disposition">
        <div ref={sceneRef} className="carte-scene">
          <div className="carte-filtres-barre">
            <div className="carte-filtres-groupe">
              {(["toutes", "lignee", "sang"] as const).map((p) => (
                <button
                  key={p}
                  type="button"
                  className="carte-pilule"
                  aria-pressed={perimetre === p}
                  onClick={() => setPerimetre(p)}
                >
                  {p === "toutes" ? "Tout l'arbre" : p === "lignee" ? "Lignée directe" : "Lien de sang"}
                </button>
              ))}

              <select
                className="carte-select"
                aria-label="Filtrer par génération"
                value={generation ?? ""}
                onChange={(e) => setGeneration(e.target.value ? Number(e.target.value) : null)}
              >
                <option value="">Toutes générations</option>
                {generationsDisponibles.map((g) => (
                  <option key={g} value={g}>
                    Génération {romain(g)}
                  </option>
                ))}
              </select>
            </div>

            <div className="carte-filtres-groupe">
              {(
                [
                  ["naissance", "Naissances"],
                  ["mariage", "Mariages"],
                  ["deces", "Décès"],
                ] as const
              ).map(([cle, libelle]) => (
                <button
                  key={cle}
                  type="button"
                  className="carte-pilule"
                  aria-pressed={types.has(cle)}
                  onClick={() => basculerType(cle)}
                >
                  {libelle}
                </button>
              ))}

              <button
                type="button"
                className="carte-pilule"
                aria-pressed={afficherChaleur}
                onClick={() => setAfficherChaleur((v) => !v)}
              >
                Densité
              </button>
            </div>
          </div>

          {afficherChaleur && (
            <CarteChaleur communes={donnees.communes} taille={taille} vue={vue} />
          )}

          <svg
            ref={svgRef}
            viewBox={`${CADRE_CARTE.x} ${CADRE_CARTE.y} ${CADRE_CARTE.w} ${CADRE_CARTE.h}`}
            className="carte-svg"
            role="application"
            aria-label="Carte géographique des ancêtres"
          >
            <g transform={`translate(${vue.x}, ${vue.y}) scale(${vue.k})`}>
              {/* Contours France + Italie selon le palier de zoom */}
              {niveau === "regions" ? (
                <>
                  {CONTOURS_REGIONS.map((zone) => {
                    const liste = donnees.parRegion.get(zone.code) ?? []
                    const nb = new Set(liste.map((o) => o.personneId)).size
                    return (
                      <path
                        key={zone.code}
                        d={zone.d}
                        fill={teinteChoro(nb, maxZone)}
                        className="zone-trace"
                        data-active={selection.type === "zone" && selection.code === zone.code ? "true" : "false"}
                        onClick={(e) => {
                          e.stopPropagation()
                          if (nb > 0) {
                            setSelection((prev) => suiteSelection(prev, { type: "zone", code: zone.code }))
                          }
                        }}
                      />
                    )
                  })}
                  {CONTOURS_REGIONS_ITALIE.map((zone) => {
                    const liste = donnees.parRegion.get(zone.code) ?? []
                    const nb = new Set(liste.map((o) => o.personneId)).size
                    return (
                      <path
                        key={zone.code}
                        d={zone.d}
                        fill={teinteChoro(nb, maxZone)}
                        className="zone-trace"
                        data-active={selection.type === "zone" && selection.code === zone.code ? "true" : "false"}
                        onClick={(e) => {
                          e.stopPropagation()
                          if (nb > 0) {
                            setSelection((prev) => suiteSelection(prev, { type: "zone", code: zone.code }))
                          }
                        }}
                      />
                    )
                  })}
                </>
              ) : (
                <>
                  {CONTOURS_DEPARTEMENTS.map((zone) => {
                    const liste = donnees.parDepartement.get(zone.code) ?? []
                    const nb = new Set(liste.map((o) => o.personneId)).size
                    return (
                      <path
                        key={zone.code}
                        d={zone.d}
                        fill={teinteChoro(nb, maxZone)}
                        className="zone-trace"
                        data-active={selection.type === "zone" && selection.code === zone.code ? "true" : "false"}
                        onClick={(e) => {
                          e.stopPropagation()
                          if (nb > 0) {
                            setSelection((prev) => suiteSelection(prev, { type: "zone", code: zone.code }))
                          }
                        }}
                      />
                    )
                  })}
                  {CONTOURS_PROVINCES_ITALIE.map((zone) => {
                    const liste = donnees.parDepartement.get(zone.code) ?? []
                    const nb = new Set(liste.map((o) => o.personneId)).size
                    return (
                      <path
                        key={zone.code}
                        d={zone.d}
                        fill={teinteChoro(nb, maxZone)}
                        className="zone-trace"
                        data-active={selection.type === "zone" && selection.code === zone.code ? "true" : "false"}
                        onClick={(e) => {
                          e.stopPropagation()
                          if (nb > 0) {
                            setSelection((prev) => suiteSelection(prev, { type: "zone", code: zone.code }))
                          }
                        }}
                      />
                    )
                  })}
                </>
              )}

              {/* Pastilles des communes */}
              {pastilles.map((p) => {
                const estActif =
                  (selection.type === "commune" && p.membres.some((m) => m.id === selection.cle)) || false
                const mesures = mesuresPastille(p.compte, estActif)
                const couleurs = pastilleLisibleSur(estActif)
                const inv = 1 / Math.max(0.4, vue.k)

                return (
                  <g
                    key={p.id}
                    transform={`translate(${p.x}, ${p.y}) scale(${inv})`}
                    className="pastille-commune"
                    role="button"
                    aria-label={`${p.libelle} (${p.compte})`}
                    onClick={(e) => {
                      e.stopPropagation()
                      if (p.membres.length === 1) {
                        setSelection((prev) => suiteSelection(prev, { type: "commune", cle: p.membres[0].id }))
                      } else {
                        const premier = donnees.communes.find((c) => c.cle === p.membres[0].id)
                        if (premier) {
                          setSelection({ type: "zone", code: premier.zoneCode })
                        }
                      }
                    }}
                  >
                    <circle
                      r={mesures.rayonPx * 1.6}
                      fill={couleurs.fond}
                      stroke={couleurs.bord}
                      strokeWidth={mesures.traitPx * 1.4}
                    />
                    <text
                      textAnchor="middle"
                      dy="5"
                      fontSize={mesures.policePx * 1.45}
                      fontWeight={600}
                      fill={couleurs.texte}
                    >
                      {p.compte}
                    </text>
                  </g>
                )
              })}

              {/* Étiquettes anti-collision */}
              {etiquettes.map((etq) => {
                const inv = 1 / Math.max(0.4, vue.k)
                return (
                  <g key={etq.id} transform={`translate(${etq.x}, ${etq.y}) scale(${inv})`}>
                    <text x={0} y={-24} textAnchor="middle" fontSize={15} className="etiquette-carte">
                      {etq.texte}
                    </text>
                  </g>
                )
              })}
            </g>
          </svg>

          {donnees.horsCarte.length > 0 && (
            <div className="carte-encart-hors">
              <h3>Outre-mer &amp; hors carte</h3>
              <p style={{ margin: "0 0 0.35rem", color: "var(--encre-douce)" }}>
                {donnees.horsCarteCount}{" "}
                {donnees.horsCarteCount > 1 ? "personnes concernées" : "personne concernée"}
              </p>
              <button
                type="button"
                className="bouton-fiche"
                onClick={() => setSelection({ type: "zone", code: "HORS" })}
              >
                Afficher le détail
              </button>
            </div>
          )}

          <div className="carte-controles-bas">
            <button
              type="button"
              aria-label="Dézoomer la carte"
              onClick={() =>
                appliquerVue({
                  k: Math.max(ECHELLE_CARTE_MIN, vue.k / 1.4),
                  x: vue.x / 1.4,
                  y: vue.y / 1.4,
                })
              }
            >
              −
            </button>
            <button type="button" onClick={() => appliquerVue({ x: 0, y: 0, k: 1 })}>
              Vue initiale
            </button>
            <button
              type="button"
              aria-label="Zoomer la carte"
              onClick={() =>
                appliquerVue({
                  k: Math.min(ECHELLE_CARTE_MAX, vue.k * 1.4),
                  x: vue.x * 1.4,
                  y: vue.y * 1.4,
                })
              }
            >
              +
            </button>
          </div>
        </div>

        {!estMobile && detailSelection && (
          <aside className="carte-panneau-lateral">
            <FicheCommune
              titre={detailSelection.titre}
              sousTitre={detailSelection.sousTitre}
              occurrences={detailSelection.occurrences}
              arbre={arbre}
              onFermer={() => setSelection({ type: "aucune" })}
            />
          </aside>
        )}

        {estMobile && (
          <DrawerSheet
            ouvert={Boolean(detailSelection)}
            titre={detailSelection?.titre ?? "Lieu"}
            onFermer={() => setSelection({ type: "aucune" })}
          >
            {detailSelection && (
              <FicheCommune
                titre={detailSelection.titre}
                sousTitre={detailSelection.sousTitre}
                occurrences={detailSelection.occurrences}
                arbre={arbre}
                onFermer={() => setSelection({ type: "aucune" })}
              />
            )}
          </DrawerSheet>
        )}
      </div>
    </div>
  )
}
