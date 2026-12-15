import { centreCarte, type Disposition } from "@/lib/layout"

export interface PointPlan {
  x: number
  y: number
}

export function mondeSousFoyer(
  vue: { x: number; y: number; k: number },
  foyer: PointPlan,
): PointPlan {
  return {
    x: (foyer.x - vue.x) / vue.k,
    y: (foyer.y - vue.y) / vue.k,
  }
}

export interface AncreFoyer {
  id: string
  rx: number
  ry: number
}

export function ancrerPoint(disposition: Disposition, monde: PointPlan): AncreFoyer | null {
  let meilleur: { id: string; carte: Disposition["cartes"][number]; score: number } | null = null
  for (const carte of disposition.cartes) {
    const centre = centreCarte(carte)
    const score = (centre.x - monde.x) ** 2 + (centre.y - monde.y) ** 2
    if (!meilleur || score < meilleur.score) meilleur = { id: carte.id, carte, score }
  }
  if (!meilleur || meilleur.carte.largeur === 0 || meilleur.carte.hauteur === 0) return null
  return {
    id: meilleur.id,
    rx: (monde.x - meilleur.carte.x) / meilleur.carte.largeur,
    ry: (monde.y - meilleur.carte.y) / meilleur.carte.hauteur,
  }
}

export function pointDeLAncre(disposition: Disposition, ancre: AncreFoyer): PointPlan | null {
  const carte = disposition.cartes.find((item) => item.id === ancre.id)
  if (!carte) return null
  return {
    x: carte.x + ancre.rx * carte.largeur,
    y: carte.y + ancre.ry * carte.hauteur,
  }
}

export function poseSousFoyer(
  k: number,
  foyer: PointPlan,
  monde: PointPlan,
): { x: number; y: number; k: number } {
  return {
    k,
    x: foyer.x - monde.x * k,
    y: foyer.y - monde.y * k,
  }
}
