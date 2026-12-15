import type { Arbre } from "@/lib/types"
import {
  CARD_H,
  CARD_W,
  ENTRE_RANGS,
  REGLAGE_STATIQUE,
  calculerDisposition,
  centreCarte,
  etendueCartes,
  relier,
  type Disposition,
  type ReglageDisposition,
} from "@/lib/layout"

export function ouvertureDuZoom(k: number): number {
  const bas = 0.38
  const haut = 1.05
  const x = Math.min(1, Math.max(0, (k - bas) / (haut - bas)))
  return x * x * (3 - 2 * x)
}

export function echelleGeneration(generation: number, ouverture: number): number {
  const distance = Math.max(0, generation - 1)
  const plancher = Math.max(0.38, 1 - distance * 0.11)
  const o = Math.min(1, Math.max(0, ouverture))
  return plancher + (1 - plancher) * o
}

export function reglageDynamique(ouverture: number): ReglageDisposition {
  if (ouverture >= 1) return REGLAGE_STATIQUE
  const o = Math.min(1, Math.max(0, ouverture))
  const echelle = (generation: number) => echelleGeneration(generation, o)
  return {
    largeur: (generation) => CARD_W * echelle(generation),
    hauteur: (generation) => CARD_H * echelle(generation),
    ecarts: {
      carte: CARD_W,
      conjoints: 28 + (52 - 28) * o,
      fratrie: 8 + (16 - 8) * o,
      bloc: 16 + (40 - 16) * o,
    },
    entreRangs: ENTRE_RANGS,
  }
}

const PALIERS = [0, 0.25, 0.5, 0.75, 1] as const

export interface NiveauDisposition {
  ouverture: number
  disposition: Disposition
}

export function preparerNiveaux(arbre: Arbre): NiveauDisposition[] {
  return PALIERS.map((ouverture) => ({
    ouverture,
    disposition: calculerDisposition(arbre, reglageDynamique(ouverture)),
  }))
}

function melange(a: number, b: number, t: number) {
  return a + (b - a) * t
}

export function dispositionAuZoom(arbre: Arbre, niveaux: NiveauDisposition[], k: number): Disposition {
  const ouverture = ouvertureDuZoom(k)
  const dernier = niveaux[niveaux.length - 1]
  if (!dernier || ouverture >= 1) return dernier.disposition
  if (ouverture <= 0) return niveaux[0].disposition
  let index = 0
  while (index < niveaux.length - 2 && niveaux[index + 1].ouverture < ouverture) index += 1
  const gauche = niveaux[index]
  const droite = niveaux[index + 1]
  const t = (ouverture - gauche.ouverture) / (droite.ouverture - gauche.ouverture)
  return interpoler(arbre, gauche.disposition, droite.disposition, t)
}

function interpoler(arbre: Arbre, depart: Disposition, arrivee: Disposition, t: number): Disposition {
  const parId = new Map(arrivee.cartes.map((carte) => [carte.id, carte]))
  const cartes = depart.cartes.map((carte) => {
    const autre = parId.get(carte.id)
    if (!autre) return carte
    return {
      ...carte,
      x: melange(carte.x, autre.x, t),
      y: melange(carte.y, autre.y, t),
      largeur: melange(carte.largeur, autre.largeur, t),
      hauteur: melange(carte.hauteur, autre.hauteur, t),
    }
  })
  const liens = relier(arbre, cartes)
  const generations = depart.generations.map((generation) => {
    const autre = arrivee.generations.find((item) => item.generation === generation.generation)
    if (!autre) return generation
    return {
      ...generation,
      y: melange(generation.y, autre.y, t),
      hauteur: melange(generation.hauteur, autre.hauteur, t),
    }
  })
  const etendue = etendueCartes(cartes)
  return {
    largeur: etendue.largeur,
    hauteur: etendue.hauteur,
    cartes,
    generations,
    unions: liens.unions,
    fratries: liens.fratries,
    familles: depart.familles,
  }
}

export function carteLaPlusProche(disposition: Disposition, monde: { x: number; y: number }): string {
  let meilleur = disposition.cartes[0]?.id ?? ""
  let score = Infinity
  for (const carte of disposition.cartes) {
    const centre = centreCarte(carte)
    const distance = (centre.x - monde.x) ** 2 + (centre.y - monde.y) ** 2
    if (distance < score) {
      score = distance
      meilleur = carte.id
    }
  }
  return meilleur
}
