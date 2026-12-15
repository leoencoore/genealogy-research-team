export interface PointChaleur {
  x: number
  y: number
  poids: number
}

export function rayonChaleur(echelle: number): number {
  return Math.max(14, Math.min(46, 26 * Math.pow(Math.max(0.5, echelle), 0.35)))
}

export function dprPlafonne(dpr: number): number {
  return Math.min(2, Math.max(1, dpr || 1))
}

export function intensiteChaleur(valeur: number, max: number): number {
  if (max <= 0 || valeur <= 0) return 0
  return Math.min(1, Math.pow(valeur / max, 0.65))
}

export function couleurChaleur(t: number): [number, number, number, number] {
  if (t <= 0.02) return [0, 0, 0, 0]
  const clamp = Math.min(1, Math.max(0, t))
  if (clamp < 0.45) {
    const u = clamp / 0.45
    return [
      Math.round(214 - u * 40),
      Math.round(176 - u * 64),
      Math.round(112 - u * 52),
      Math.round(35 + u * 85),
    ]
  }
  const u = (clamp - 0.45) / 0.55
  return [
    Math.round(174 - u * 63),
    Math.round(112 - u * 74),
    Math.round(60 - u * 28),
    Math.round(120 + u * 90),
  ]
}

export function densiteChaleur(
  largeur: number,
  hauteur: number,
  points: readonly PointChaleur[],
  rayonPx: number,
): { grille: Float32Array; max: number } {
  const grille = new Float32Array(largeur * hauteur)
  if (!points.length || largeur <= 0 || hauteur <= 0) return { grille, max: 0 }

  const r = Math.max(4, Math.ceil(rayonPx))
  const sigma2 = (rayonPx * 0.52) ** 2 * 2
  let max = 0

  for (const pt of points) {
    const cx = Math.round(pt.x)
    const cy = Math.round(pt.y)
    const x0 = Math.max(0, cx - r)
    const x1 = Math.min(largeur - 1, cx + r)
    const y0 = Math.max(0, cy - r)
    const y1 = Math.min(hauteur - 1, cy + r)
    for (let y = y0; y <= y1; y += 1) {
      const dy2 = (y - pt.y) ** 2
      const row = y * largeur
      for (let x = x0; x <= x1; x += 1) {
        const d2 = (x - pt.x) ** 2 + dy2
        if (d2 > r * r) continue
        const v = pt.poids * Math.exp(-d2 / sigma2)
        const nv = grille[row + x] + v
        grille[row + x] = nv
        if (nv > max) max = nv
      }
    }
  }
  return { grille, max }
}
