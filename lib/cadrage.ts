import { CONFIG_FAMILLE } from "@/lib/config-famille"
import { CARD_H, CARD_W, type Disposition } from "@/lib/layout"

/** Au départ, cadrer les proches plutôt que réduire l'arbre entier à des timbres-poste. */
export function cadrerArbre(
  largeur: number,
  hauteur: number,
  disposition: Pick<Disposition, "largeur" | "hauteur" | "cartes">,
  mode: "auto" | "tout",
) {
  const racine =
    disposition.cartes.find((carte) => carte.id === CONFIG_FAMILLE.idRacineDefaut) ??
    disposition.cartes.find((carte) => carte.famille === "central")
  if (mode === "tout" || !racine) {
    const k = Math.min(
      1.15,
      Math.max(1, largeur - 32) / disposition.largeur,
      Math.max(1, hauteur - 32) / disposition.hauteur,
    )
    return {
      k,
      x: (largeur - disposition.largeur * k) / 2,
      y: (hauteur - disposition.hauteur * k) / 2,
    }
  }
  const k = Math.max(0.68, Math.min(1.15, largeur / 565, hauteur / 670))
  return {
    k,
    x: largeur / 2 - (racine.x + CARD_W / 2) * k,
    y: hauteur - Math.max(largeur <= 800 ? 72 : 32, hauteur * 0.09) - (racine.y + CARD_H) * k,
  }
}

export const DUREE_RECENTRAGE = 500

export interface ZoneVue {
  x: number
  y: number
  w: number
  h: number
}

export interface CarteCadree {
  x: number
  y: number
  largeur: number
  hauteur: number
}

export function cadrerApparus(
  zone: ZoneVue,
  cartes: readonly CarteCadree[],
  kCourant: number,
  kMin: number,
  marge = 36,
): { x: number; y: number; k: number } | null {
  if (!cartes.length || !(kCourant > 0)) return null
  let minX = Infinity
  let maxX = -Infinity
  let minY = Infinity
  let maxY = -Infinity
  for (const carte of cartes) {
    minX = Math.min(minX, carte.x)
    maxX = Math.max(maxX, carte.x + carte.largeur)
    minY = Math.min(minY, carte.y)
    maxY = Math.max(maxY, carte.y + carte.hauteur)
  }
  const largeur = Math.max(maxX - minX, 1)
  const hauteur = Math.max(maxY - minY, 1)
  const utileW = Math.max(zone.w - marge * 2, 1)
  const utileH = Math.max(zone.h - marge * 2, 1)
  const kTient = Math.min(utileW / largeur, utileH / hauteur)
  const plancher = Math.min(kCourant, kMin)
  const k = Math.min(kCourant, Math.max(plancher, kTient))
  const cx = (minX + maxX) / 2
  const cy = (minY + maxY) / 2
  return {
    k,
    x: zone.x + zone.w / 2 - cx * k,
    y: zone.y + zone.h / 2 - cy * k,
  }
}

export function conserverAncrage(
  avant: { x: number; y: number; k: number },
  centreAvant: { x: number; y: number },
  centreApres: { x: number; y: number },
) {
  const ecranX = avant.x + centreAvant.x * avant.k
  const ecranY = avant.y + centreAvant.y * avant.k
  return {
    k: avant.k,
    x: ecranX - centreApres.x * avant.k,
    y: ecranY - centreApres.y * avant.k,
  }
}
