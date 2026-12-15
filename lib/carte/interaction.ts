export function seuilGlisse(pointerType: string): number {
  return pointerType === "touch" ? 10 : 5
}

export function ecartPoints(a: { x: number; y: number }, b: { x: number; y: number }): number {
  return Math.hypot(a.x - b.x, a.y - b.y)
}

export function rayonCible(pointerType: string, echelle: number): number {
  const px = pointerType === "touch" ? 24 : 14
  return px / Math.max(0.35, echelle)
}

export type SelectionCarte =
  | { type: "aucune" }
  | { type: "zone"; code: string }
  | { type: "commune"; cle: string }

export function suiteSelection(actuelle: SelectionCarte, clic: SelectionCarte): SelectionCarte {
  if (clic.type === "aucune") return { type: "aucune" }
  if (actuelle.type === clic.type) {
    if (actuelle.type === "zone" && clic.type === "zone" && actuelle.code === clic.code) {
      return { type: "aucune" }
    }
    if (actuelle.type === "commune" && clic.type === "commune" && actuelle.cle === clic.cle) {
      return { type: "aucune" }
    }
  }
  return clic
}
