export const ECHELLE_ETIQUETTES = "var(--echelle-etiquettes, 1)"
export const TRANSFORM_CONTRE_ECHELLE = "scale(var(--inv-echelle-carte, 1))"

export function unitesEtiquette(pixels: number, echelle: number): number {
  return pixels / Math.max(0.25, echelle)
}

export function tailleEtiquetteEcran(texte: string, taillePx = 11): { w: number; h: number } {
  const largeurCar = taillePx * 0.58
  return {
    w: Math.max(24, texte.length * largeurCar + 10),
    h: taillePx + 6,
  }
}

export interface BoiteCarte {
  x1: number
  y1: number
  x2: number
  y2: number
}

export function boiteEtiquette(
  ancre: { x: number; y: number },
  texte: string,
  echelle: number,
  decalY = -12,
  taillePx = 11,
): BoiteCarte {
  const ecran = tailleEtiquetteEcran(texte, taillePx)
  const w = unitesEtiquette(ecran.w, echelle)
  const h = unitesEtiquette(ecran.h, echelle)
  const dy = unitesEtiquette(decalY, echelle)
  return {
    x1: ancre.x - w / 2,
    y1: ancre.y + dy - h / 2,
    x2: ancre.x + w / 2,
    y2: ancre.y + dy + h / 2,
  }
}

function chevauche(a: BoiteCarte, b: BoiteCarte): boolean {
  return a.x1 < b.x2 && a.x2 > b.x1 && a.y1 < b.y2 && a.y2 > b.y1
}

export interface CandidatEtiquette {
  id: string
  texte: string
  x: number
  y: number
  poids: number
  prioritaire?: boolean
}

export interface EtiquetteRetenue extends CandidatEtiquette {
  boite: BoiteCarte
}

export function placerEtiquettes(
  candidats: readonly CandidatEtiquette[],
  echelle: number,
  obstacles: readonly BoiteCarte[] = [],
  decalY = -12,
  taillePx = 11,
): EtiquetteRetenue[] {
  const tries = [...candidats].sort(
    (a, b) => Number(Boolean(b.prioritaire)) - Number(Boolean(a.prioritaire)) || b.poids - a.poids || a.id.localeCompare(b.id),
  )
  const retenues: EtiquetteRetenue[] = []
  const occupees: BoiteCarte[] = [...obstacles]

  for (const c of tries) {
    const boite = boiteEtiquette({ x: c.x, y: c.y }, c.texte, echelle, decalY, taillePx)
    if (!c.prioritaire && occupees.some((autre) => chevauche(boite, autre))) continue
    retenues.push({ ...c, boite })
    occupees.push(boite)
  }
  return retenues
}
