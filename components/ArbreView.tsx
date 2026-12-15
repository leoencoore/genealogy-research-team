"use client"

import { select } from "d3-selection"
import { zoom, zoomIdentity, type ZoomBehavior } from "d3-zoom"
import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { DrawerSheet } from "@/components/DrawerSheet"
import { EnteteSite } from "@/components/EnteteSite"
import { Panneau } from "@/components/Panneau"
import { RechercheArbre } from "@/components/RechercheArbre"
import { datesCourtes, nomComplet, nomCourt } from "@/lib/afficher"
import type { RoleAcces } from "@/lib/auth"
import { cadrerApparus, cadrerArbre, conserverAncrage } from "@/lib/cadrage"
import { CONFIG_FAMILLE } from "@/lib/config-famille"
import { dispositionAuZoom, preparerNiveaux } from "@/lib/espacement"
import { CARD_H, CARD_W, centreCarte } from "@/lib/layout"
import { lieuCourt } from "@/lib/lieux"
import { romain } from "@/lib/romain"
import type { Arbre } from "@/lib/types"
import {
  arbreVisible,
  idsVisibles as calculerIdsVisibles,
  ligneeDirecte,
  ouvertureFiche,
  parcoursDirect,
  revelerBranche,
  type ModeVue,
} from "@/lib/visibilite"
import {
  annulerZoomTactile,
  avancerZoomGlisse,
  debutPointerZoom,
  etatZoomInitial,
  finPointerZoom,
  finTapCourt,
  type EtatZoomTactile,
} from "@/lib/zoom-tactile"

const K_MIN = 0.22
const K_MAX = 2.4

function tronquer(texte: string, max: number): string {
  return texte.length > max ? `${texte.slice(0, max - 1)}…` : texte
}

export function ArbreView({
  arbre,
  personneInitiale,
  notePriveeRacine,
  role = "proprietaire",
}: {
  arbre: Arbre
  personneInitiale?: string | null
  notePriveeRacine?: string | null
  role?: RoleAcces
}) {
  const racine = useMemo(
    () =>
      arbre.personnes.find((p) => p.id === CONFIG_FAMILLE.idRacineDefaut) ??
      arbre.personnes.find((p) => p.generation === 1 && !p.vide) ??
      arbre.personnes[0],
    [arbre.personnes],
  )
  const idRacine = racine?.id ?? CONFIG_FAMILLE.idRacineDefaut
  const prenomRacine = racine?.prenoms?.split(/\s+/)[0] || CONFIG_FAMILLE.prenomRacine

  const ouverture = useMemo(() => ouvertureFiche(arbre, personneInitiale), [arbre, personneInitiale])

  const [mode, setMode] = useState<ModeVue>(() => {
    if (!ouverture.selection) return "lignee"
    const lignee = ligneeDirecte(arbre)
    if (lignee.has(ouverture.selection) || ouverture.deplies.length > 0) return "lignee"
    return "complet"
  })
  const [deplies, setDeplies] = useState<string[]>(() => ouverture.deplies)
  const [brancheRacineId, setBrancheRacineId] = useState<string | null>(null)
  const [selectionId, setSelectionId] = useState<string | null>(ouverture.selection)
  const [estMobile, setEstMobile] = useState(false)

  const zoneRef = useRef<HTMLDivElement>(null)
  const svgRef = useRef<SVGSVGElement>(null)
  const zoomRef = useRef<ZoomBehavior<SVGSVGElement, unknown> | null>(null)
  const [taille, setTaille] = useState<{ w: number; h: number }>({ w: 1200, h: 760 })
  const [transform, setTransform] = useState<{ x: number; y: number; k: number }>({ x: 0, y: 0, k: 0.9 })
  const zoomTactileRef = useRef<EtatZoomTactile>(etatZoomInitial())
  const pointerDepartRef = useRef<{ x: number; y: number; t: number } | null>(null)
  const initialiseRef = useRef(false)

  const parId = useMemo(() => new Map(arbre.personnes.map((p) => [p.id, p])), [arbre.personnes])

  useEffect(() => {
    function majMedia() {
      setEstMobile(window.innerWidth <= 820)
    }
    majMedia()
    window.addEventListener("resize", majMedia)
    return () => window.removeEventListener("resize", majMedia)
  }, [])

  useEffect(() => {
    const el = zoneRef.current
    if (!el) return
    const obs = new ResizeObserver((entries) => {
      const rect = entries[0]?.contentRect
      if (rect && rect.width > 0 && rect.height > 0) {
        setTaille({ w: rect.width, h: rect.height })
      }
    })
    obs.observe(el)
    return () => obs.disconnect()
  }, [])

  const visibles = useMemo(() => {
    if (brancheRacineId) {
      const direct = parcoursDirect(arbre, brancheRacineId).personnes
      const parentsRacine = arbre.unions
        .filter((u) => u.enfants.some((e) => e.id === idRacine))
        .flatMap((u) => u.partenaires)
      direct.add(idRacine)
      for (const pid of parentsRacine) direct.add(pid)
      return direct
    }
    return calculerIdsVisibles(arbre, mode, deplies)
  }, [arbre, mode, deplies, brancheRacineId, idRacine])

  const sousArbre = useMemo(() => arbreVisible(arbre, visibles), [arbre, visibles])
  const niveaux = useMemo(() => preparerNiveaux(sousArbre), [sousArbre])
  const disposition = useMemo(
    () => dispositionAuZoom(sousArbre, niveaux, transform.k),
    [sousArbre, niveaux, transform.k],
  )
  const dispositionPleine = niveaux[niveaux.length - 1]?.disposition ?? disposition

  const appliquerTransform = useCallback((cible: { x: number; y: number; k: number }) => {
    const svg = svgRef.current
    const zb = zoomRef.current
    if (svg && zb) {
      select(svg).call(zb.transform, zoomIdentity.translate(cible.x, cible.y).scale(cible.k))
    } else {
      setTransform(cible)
    }
  }, [])

  useEffect(() => {
    const svg = svgRef.current
    if (!svg) return
    const zb = zoom<SVGSVGElement, unknown>()
      .scaleExtent([K_MIN, K_MAX])
      .filter((event) => {
        if (zoomTactileRef.current.kind === "second-contact") return false
        return !event.button
      })
      .on("zoom", (event) => {
        const { x, y, k } = event.transform
        setTransform({ x, y, k })
      })
    zoomRef.current = zb
    select(svg).call(zb).on("dblclick.zoom", null)
  }, [])

  useEffect(() => {
    if (initialiseRef.current || taille.w <= 0 || taille.h <= 0 || !dispositionPleine.cartes.length) return
    initialiseRef.current = true
    if (ouverture.selection) {
      const carte = dispositionPleine.cartes.find((c) => c.id === ouverture.selection)
      if (carte) {
        const k = 0.95
        appliquerTransform({
          k,
          x: taille.w / 2 - (carte.x + carte.largeur / 2) * k,
          y: taille.h / 2 - (carte.y + carte.hauteur / 2) * k,
        })
        return
      }
    }
    appliquerTransform(cadrerArbre(taille.w, taille.h, dispositionPleine, "auto"))
  }, [taille, dispositionPleine, ouverture.selection, appliquerTransform])

  const centrerSurPersonne = useCallback(
    (id: string) => {
      if (!visibles.has(id)) {
        setBrancheRacineId(null)
        setMode("complet")
      }
      setSelectionId(id)
      requestAnimationFrame(() => {
        const carte = disposition.cartes.find((c) => c.id === id)
        if (!carte) return
        const k = Math.max(0.85, Math.min(1.2, transform.k))
        appliquerTransform({
          k,
          x: taille.w / 2 - (carte.x + carte.largeur / 2) * k,
          y: taille.h / 2 - (carte.y + carte.hauteur / 2) * k,
        })
      })
    },
    [visibles, disposition.cartes, transform.k, taille, appliquerTransform],
  )

  const lignee = useMemo(() => ligneeDirecte(arbre), [arbre])

  function basculerAncre(ancreId: string) {
    const nouveaux = [...revelerBranche(arbre, ancreId, lignee)].filter((id) => !visibles.has(id))
    if (!nouveaux.length) return

    const carteAvant = disposition.cartes.find((c) => c.id === ancreId)
    const centreAvant = carteAvant ? centreCarte(carteAvant) : null

    const prochainDeplies = deplies.includes(ancreId) ? deplies : [...deplies, ancreId]
    const prochainsVisibles = calculerIdsVisibles(arbre, mode, prochainDeplies)
    const prochainSousArbre = arbreVisible(arbre, prochainsVisibles)
    const prochainsNiveaux = preparerNiveaux(prochainSousArbre)
    const prochaineDispo = dispositionAuZoom(prochainSousArbre, prochainsNiveaux, transform.k)

    setDeplies(prochainDeplies)

    const carteApres = prochaineDispo.cartes.find((c) => c.id === ancreId)
    if (centreAvant && carteApres) {
      const ancre = conserverAncrage(transform, centreAvant, centreCarte(carteApres))
      const cartesApparues = prochaineDispo.cartes.filter((c) => nouveaux.includes(c.id) || c.id === ancreId)
      const cadre = cadrerApparus({ x: 0, y: 0, w: taille.w, h: taille.h }, cartesApparues, ancre.k, K_MIN)
      appliquerTransform(cadre ?? ancre)
    }
  }

  const carteRacine = disposition.cartes.find((c) => c.id === idRacine)
  const racineHorsChamp = useMemo(() => {
    if (!carteRacine) return false
    const sx = transform.x + (carteRacine.x + carteRacine.largeur / 2) * transform.k
    const sy = transform.y + (carteRacine.y + carteRacine.hauteur / 2) * transform.k
    return sx < -40 || sx > taille.w + 40 || sy < -40 || sy > taille.h + 40
  }, [carteRacine, transform, taille])

  const personneSelectionnee = useMemo(
    () => (selectionId ? parId.get(selectionId) ?? null : null),
    [parId, selectionId],
  )

  const branchePersonneNom = useMemo(() => {
    if (!brancheRacineId) return null
    const p = parId.get(brancheRacineId)
    return p ? nomCourt(p) : brancheRacineId
  }, [parId, brancheRacineId])

  const carteParId = useMemo(
    () => new Map(disposition.cartes.map((c) => [c.id, c])),
    [disposition.cartes],
  )

  return (
    <div className="page-arbre">
      <EnteteSite role={role} />

      <div className="arbre-disposition">
        <div ref={zoneRef} className="arbre-canevas-zone">
          <div className="arbre-barre-outils">
            <div className="arbre-barre-gauche">
              <div className="groupe-modes" role="group" aria-label="Périmètre d'affichage">
                <button
                  type="button"
                  className="bouton-mode"
                  aria-pressed={mode === "lignee" && !brancheRacineId}
                  onClick={() => {
                    setBrancheRacineId(null)
                    setDeplies([])
                    setMode("lignee")
                  }}
                >
                  Lignée directe
                </button>
                <button
                  type="button"
                  className="bouton-mode"
                  aria-pressed={mode === "complet" && !brancheRacineId}
                  onClick={() => {
                    setBrancheRacineId(null)
                    setMode("complet")
                  }}
                >
                  Arbre complet ({arbre.personnes.filter((p) => !p.vide).length})
                </button>
              </div>

              {brancheRacineId && (
                <div className="bandeau-branche">
                  <span>Branche de {branchePersonneNom}</span>
                  <button
                    type="button"
                    aria-label="Quitter la vue branche"
                    onClick={() => setBrancheRacineId(null)}
                  >
                    ×
                  </button>
                </div>
              )}
            </div>

            <div className="arbre-barre-droite">
              <RechercheArbre arbre={arbre} onChoisir={centrerSurPersonne} />
            </div>
          </div>

          <svg
            ref={svgRef}
            className="arbre-svg"
            role="application"
            aria-label="Arbre généalogique interactif"
            onPointerDown={(e) => {
              if (e.pointerType !== "touch") return
              const pt = { x: e.clientX, y: e.clientY }
              pointerDepartRef.current = { ...pt, t: performance.now() }
              zoomTactileRef.current = debutPointerZoom(
                zoomTactileRef.current,
                e.pointerId,
                pt,
                performance.now(),
                transform,
              )
            }}
            onPointerMove={(e) => {
              if (e.pointerType !== "touch") return
              const { etat, transform: nouveau } = avancerZoomGlisse(
                zoomTactileRef.current,
                e.pointerId,
                { x: e.clientX, y: e.clientY },
                K_MIN,
                K_MAX,
              )
              zoomTactileRef.current = etat
              if (nouveau) appliquerTransform(nouveau)
            }}
            onPointerUp={(e) => {
              if (e.pointerType !== "touch") return
              const fin = finPointerZoom(zoomTactileRef.current, e.pointerId)
              zoomTactileRef.current = fin.etat
              const dep = pointerDepartRef.current
              pointerDepartRef.current = null
              if (!fin.aZoomé && dep) {
                const dt = performance.now() - dep.t
                const dist = Math.hypot(e.clientX - dep.x, e.clientY - dep.y)
                if (dt < 260 && dist < 14) {
                  zoomTactileRef.current = finTapCourt(
                    zoomTactileRef.current,
                    { x: e.clientX, y: e.clientY },
                    performance.now(),
                  )
                }
              }
            }}
            onPointerCancel={() => {
              zoomTactileRef.current = annulerZoomTactile()
              pointerDepartRef.current = null
            }}
          >
            <g transform={`translate(${transform.x}, ${transform.y}) scale(${transform.k})`}>
              {/* Repères discrets des générations */}
              {disposition.generations.map((gen) => (
                <g key={gen.generation} aria-hidden="true">
                  <text
                    x={12}
                    y={gen.y + 18}
                    fontSize={12}
                    fill="var(--encre-effacee)"
                    fontFamily="var(--police-titre)"
                  >
                    Gén. {romain(gen.generation)}
                  </text>
                </g>
              ))}

              {/* Traits de fratries */}
              {disposition.fratries.map((fratrie) => (
                <g key={fratrie.id}>
                  <line
                    x1={fratrie.x1}
                    y1={fratrie.y}
                    x2={fratrie.x2}
                    y2={fratrie.y}
                    className="trait-fratrie"
                  />
                  {fratrie.ids.map((mid) => {
                    const mc = carteParId.get(mid)
                    if (!mc) return null
                    const cx = mc.x + mc.largeur / 2
                    return (
                      <line
                        key={mid}
                        x1={cx}
                        y1={fratrie.y}
                        x2={cx}
                        y2={mc.y}
                        className="trait-fratrie"
                      />
                    )
                  })}
                </g>
              ))}

              {/* Traits d'unions et de filiation */}
              {disposition.unions.map((u) => {
                const railY = u.railY ?? u.origineY + 28
                const departY = u.symbole ? u.symbole.y : u.origineY
                return (
                  <g key={u.id}>
                    {u.conjoint &&
                      (u.conjoint.detourY != null ? (
                        <path
                          d={`M ${u.conjoint.x1} ${u.conjoint.y1} V ${u.conjoint.detourY} H ${u.conjoint.x2} V ${u.conjoint.y2}`}
                          className="trait-union"
                          data-nature={u.nature}
                        />
                      ) : (
                        <line
                          x1={u.conjoint.x1}
                          y1={u.conjoint.y1}
                          x2={u.conjoint.x2}
                          y2={u.conjoint.y2}
                          className="trait-union"
                          data-nature={u.nature}
                        />
                      ))}

                    {u.enfants.length > 0 && (
                      <>
                        <line
                          x1={u.origineX}
                          y1={departY}
                          x2={u.origineX}
                          y2={railY}
                          className="trait-parent-enfant"
                          data-statut={u.statut}
                        />
                        <line
                          x1={Math.min(u.origineX, ...u.enfants.map((e) => e.x))}
                          y1={railY}
                          x2={Math.max(u.origineX, ...u.enfants.map((e) => e.x))}
                          y2={railY}
                          className="trait-parent-enfant"
                          data-statut={u.statut}
                        />
                        {u.enfants.map((e) => (
                          <line
                            key={e.id}
                            x1={e.x}
                            y1={railY}
                            x2={e.x}
                            y2={e.y}
                            className="trait-parent-enfant"
                            data-statut={e.statut}
                          />
                        ))}
                      </>
                    )}
                  </g>
                )
              })}

              {/* Cartes des personnes */}
              {disposition.cartes.map((carte) => {
                const personne = parId.get(carte.id)
                if (!personne) return null
                const ratioX = carte.largeur / CARD_W
                const ratioY = carte.hauteur / CARD_H
                const caches =
                  mode === "lignee" && !brancheRacineId && lignee.has(personne.id)
                    ? [...revelerBranche(arbre, personne.id, lignee)].filter((id) => !visibles.has(id))
                    : []
                const nbCaches = caches.length
                const lieu = lieuCourt(personne.naissance?.lieu ?? personne.deces?.lieu)

                return (
                  <g
                    key={carte.id}
                    transform={`translate(${carte.x}, ${carte.y})`}
                    className="carte-noeud"
                    data-selection={selectionId === carte.id ? "true" : "false"}
                    data-racine={carte.id === idRacine ? "true" : "false"}
                    data-vide={personne.vide ? "true" : "false"}
                    onClick={(e) => {
                      e.stopPropagation()
                      setSelectionId(carte.id)
                    }}
                  >
                    <g transform={`scale(${ratioX}, ${ratioY})`}>
                      <rect x={0} y={0} width={CARD_W} height={CARD_H} rx={4} className="carte-fond" />
                      <rect
                        x={0}
                        y={0}
                        width={5}
                        height={CARD_H}
                        rx={2}
                        className="carte-bandeau-statut"
                        data-statut={personne.statut}
                      />

                      {personne.vide ? (
                        <>
                          <text x={16} y={48} className="carte-prenom" fontStyle="italic">
                            {personne.sexe === "homme" ? "Père inconnu" : "Mère inconnue"}
                          </text>
                          <text x={16} y={72} className="carte-lieu">
                            Branche à documenter
                          </text>
                        </>
                      ) : (
                        <>
                          <text x={15} y={30} className="carte-prenom">
                            {tronquer(personne.prenoms || "Prénom inconnu", 23)}
                          </text>
                          <text x={15} y={52} className="carte-nom">
                            {tronquer(personne.nom || "NOM INCONNU", 22)}
                          </text>
                          <text x={15} y={76} className="carte-dates">
                            {datesCourtes(personne)}
                          </text>
                          {lieu && (
                            <text x={15} y={96} className="carte-lieu">
                              {tronquer(lieu, 26)}
                            </text>
                          )}
                        </>
                      )}
                    </g>

                    {nbCaches > 0 && (
                      <g
                        transform={`translate(${carte.largeur - 12}, 12)`}
                        className="bouton-deplier-parents"
                        role="button"
                        aria-label={`Déplier les proches de ${nomCourt(personne)}`}
                        onClick={(e) => {
                          e.stopPropagation()
                          basculerAncre(personne.id)
                        }}
                      >
                        <circle r={10} />
                        <text textAnchor="middle" dy="3.5">
                          +{nbCaches}
                        </text>
                      </g>
                    )}
                  </g>
                )
              })}
            </g>
          </svg>

          <div className="arbre-controles-zoom" aria-label="Contrôles de zoom">
            <button
              type="button"
              aria-label="Dézoomer"
              onClick={() => {
                const k = Math.max(K_MIN, transform.k / 1.25)
                appliquerTransform({
                  k,
                  x: taille.w / 2 - ((taille.w / 2 - transform.x) / transform.k) * k,
                  y: taille.h / 2 - ((taille.h / 2 - transform.y) / transform.k) * k,
                })
              }}
            >
              −
            </button>
            <button
              type="button"
              onClick={() => appliquerTransform(cadrerArbre(taille.w, taille.h, dispositionPleine, "tout"))}
            >
              Vue d&apos;ensemble
            </button>
            <button
              type="button"
              aria-label="Zoomer"
              onClick={() => {
                const k = Math.min(K_MAX, transform.k * 1.25)
                appliquerTransform({
                  k,
                  x: taille.w / 2 - ((taille.w / 2 - transform.x) / transform.k) * k,
                  y: taille.h / 2 - ((taille.h / 2 - transform.y) / transform.k) * k,
                })
              }}
            >
              +
            </button>
          </div>

          <div className="legende-arbre" aria-hidden="true">
            <span className="legende-item">
              <span className="legende-puce" style={{ background: "var(--prouve)" }} />
              Prouvé par acte
            </span>
            <span className="legende-item">
              <span className="legende-puce" style={{ background: "var(--probable)" }} />
              Probable
            </span>
            <span className="legende-item">
              <span className="legende-puce" style={{ background: "var(--trait-fin)" }} />
              À documenter
            </span>
          </div>

          {racineHorsChamp && (
            <button
              type="button"
              className="rappel-racine"
              onClick={() => appliquerTransform(cadrerArbre(taille.w, taille.h, dispositionPleine, "auto"))}
            >
              Revenir à {prenomRacine}
            </button>
          )}
        </div>

        {!estMobile && personneSelectionnee && (
          <aside className="arbre-panneau-lateral">
            <Panneau
              arbre={arbre}
              personne={personneSelectionnee}
              notePrivee={personneSelectionnee.id === idRacine ? notePriveeRacine : null}
              brancheActive={brancheRacineId === personneSelectionnee.id}
              onBasculerBranche={() =>
                setBrancheRacineId((actuel) =>
                  actuel === personneSelectionnee.id ? null : personneSelectionnee.id,
                )
              }
              onChoisirPersonne={centrerSurPersonne}
              onFermer={() => setSelectionId(null)}
            />
          </aside>
        )}

        {estMobile && (
          <DrawerSheet
            ouvert={Boolean(personneSelectionnee)}
            titre={personneSelectionnee ? nomComplet(personneSelectionnee) : "Fiche"}
            onFermer={() => setSelectionId(null)}
          >
            {personneSelectionnee && (
              <Panneau
                arbre={arbre}
                personne={personneSelectionnee}
                notePrivee={personneSelectionnee.id === idRacine ? notePriveeRacine : null}
                brancheActive={brancheRacineId === personneSelectionnee.id}
                onBasculerBranche={() =>
                  setBrancheRacineId((actuel) =>
                    actuel === personneSelectionnee.id ? null : personneSelectionnee.id,
                  )
                }
                onChoisirPersonne={centrerSurPersonne}
                onFermer={() => setSelectionId(null)}
              />
            )}
          </DrawerSheet>
        )}
      </div>
    </div>
  )
}
