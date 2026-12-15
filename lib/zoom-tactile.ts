export const DELAI_DOUBLE_TAP = 320
export const RAYON_DOUBLE_TAP = 36
export const SEUIL_ZOOM_GLISSE = 10
export const SENSIBILITE_ZOOM_GLISSE = 220

export interface PointEcran {
  x: number
  y: number
}

export interface TransformVue {
  x: number
  y: number
  k: number
}

export type EtatZoomTactile =
  | { kind: "idle" }
  | { kind: "apres-tap"; t: number; x: number; y: number }
  | {
      kind: "second-contact"
      pointeur: number
      ancre: PointEcran
      y0: number
      transform0: TransformVue
      actif: boolean
    }

export function etatZoomInitial(): EtatZoomTactile {
  return { kind: "idle" }
}

function distance(a: PointEcran, b: PointEcran): number {
  const dx = a.x - b.x
  const dy = a.y - b.y
  return Math.hypot(dx, dy)
}

export function doubleTapValide(
  etat: EtatZoomTactile,
  maintenant: number,
  point: PointEcran,
): boolean {
  if (etat.kind !== "apres-tap") return false
  if (maintenant - etat.t > DELAI_DOUBLE_TAP) return false
  return distance(point, { x: etat.x, y: etat.y }) <= RAYON_DOUBLE_TAP
}

export function transformZoomGlisse(
  transform0: TransformVue,
  ancre: PointEcran,
  dy: number,
  kMin: number,
  kMax: number,
): TransformVue {
  const brut = transform0.k * Math.exp(dy / SENSIBILITE_ZOOM_GLISSE)
  const k = Math.min(kMax, Math.max(kMin, brut))
  return {
    k,
    x: ancre.x - ((ancre.x - transform0.x) / transform0.k) * k,
    y: ancre.y - ((ancre.y - transform0.y) / transform0.k) * k,
  }
}

export function debutPointerZoom(
  etat: EtatZoomTactile,
  pointeur: number,
  point: PointEcran,
  maintenant: number,
  transform: TransformVue,
): EtatZoomTactile {
  if (doubleTapValide(etat, maintenant, point)) {
    return {
      kind: "second-contact",
      pointeur,
      ancre: point,
      y0: point.y,
      transform0: transform,
      actif: false,
    }
  }
  return etat
}

export function finTapCourt(
  _etat: EtatZoomTactile,
  point: PointEcran,
  maintenant: number,
): EtatZoomTactile {
  return { kind: "apres-tap", t: maintenant, x: point.x, y: point.y }
}

export function avancerZoomGlisse(
  etat: EtatZoomTactile,
  pointeur: number,
  point: PointEcran,
  kMin: number,
  kMax: number,
): { etat: EtatZoomTactile; transform: TransformVue | null } {
  if (etat.kind !== "second-contact" || etat.pointeur !== pointeur) {
    return { etat, transform: null }
  }
  const dy = point.y - etat.y0
  const actif = etat.actif || Math.abs(dy) >= SEUIL_ZOOM_GLISSE
  if (!actif) return { etat, transform: null }
  const prochain: EtatZoomTactile = { ...etat, actif: true }
  return {
    etat: prochain,
    transform: transformZoomGlisse(etat.transform0, etat.ancre, dy, kMin, kMax),
  }
}

export function finPointerZoom(
  etat: EtatZoomTactile,
  pointeur: number,
): { etat: EtatZoomTactile; aZoomé: boolean } {
  if (etat.kind === "second-contact" && etat.pointeur === pointeur) {
    return { etat: etatZoomInitial(), aZoomé: etat.actif }
  }
  return { etat, aZoomé: false }
}

export function annulerZoomTactile(): EtatZoomTactile {
  return etatZoomInitial()
}
