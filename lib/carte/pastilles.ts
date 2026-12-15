import type { BoiteCarte } from "@/lib/carte/etiquettes"

export const CIBLE_TACTILE_PX = 36
export const ECART_PASTILLE_PX = 8

export interface MesuresPastille {
  rayonPx: number
  policePx: number
  traitPx: number
}

export function mesuresPastille(compte: number, actif = false): MesuresPastille {
  const base = Math.min(20, 10 + Math.sqrt(Math.max(1, compte)) * 2.4)
  const rayonPx = Math.round((actif ? base + 2.5 : base) * 10) / 10
  return {
    rayonPx,
    policePx: compte >= 10 ? 10.5 : 11,
    traitPx: actif ? 2.2 : 1.5,
  }
}

export function taillePastilleEcran(compte: number, actif = false): { w: number; h: number } {
  const { rayonPx } = mesuresPastille(compte, actif)
  const d = Math.max(rayonPx * 2, 20)
  return { w: d, h: d }
}

export function boitePastille(
  centre: { x: number; y: number },
  compte: number,
  echelle: number,
  actif = false,
): BoiteCarte {
  const { rayonPx } = mesuresPastille(compte, actif)
  const r = (rayonPx + ECART_PASTILLE_PX / 2) / Math.max(0.25, echelle)
  return {
    x1: centre.x - r,
    y1: centre.y - r,
    x2: centre.x + r,
    y2: centre.y + r,
  }
}

export function pastilleLisibleSur(fondSombre: boolean): { fond: string; texte: string; bord: string } {
  return fondSombre
    ? { fond: "#fbf7ef", texte: "#241d16", bord: "#6f2620" }
    : { fond: "#6f2620", texte: "#fbf7ef", bord: "#fbf7ef" }
}

export function facteurSeparationPastilles(echelle: number): number {
  return 26 / Math.max(0.35, echelle)
}

export interface PointPastille {
  id: string
  libelle: string
  x: number
  y: number
  compte: number
}

export interface GroupePastille {
  id: string
  libelle: string
  x: number
  y: number
  compte: number
  membres: PointPastille[]
}

export function regrouperPastilles(
  points: readonly PointPastille[],
  echelle: number,
  distancePx = 26,
): GroupePastille[] {
  const seuil = distancePx / Math.max(0.35, echelle)
  const restants = [...points].sort((a, b) => b.compte - a.compte || a.id.localeCompare(b.id))
  const groupes: GroupePastille[] = []

  while (restants.length > 0) {
    const chef = restants.shift()!
    const membres = [chef]
    let sommeX = chef.x * chef.compte
    let sommeY = chef.y * chef.compte
    let total = chef.compte

    for (let i = restants.length - 1; i >= 0; i -= 1) {
      const cand = restants[i]
      const cx = sommeX / total
      const cy = sommeY / total
      if (Math.hypot(cand.x - cx, cand.y - cy) <= seuil) {
        membres.push(cand)
        sommeX += cand.x * cand.compte
        sommeY += cand.y * cand.compte
        total += cand.compte
        restants.splice(i, 1)
      }
    }

    groupes.push({
      id: membres.length === 1 ? chef.id : membres.map((m) => m.id).sort().join("+"),
      libelle: membres.length === 1 ? chef.libelle : `${membres.length} lieux (${chef.libelle}…)`,
      x: sommeX / total,
      y: sommeY / total,
      compte: total,
      membres,
    })
  }

  return groupes
}
