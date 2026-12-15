export interface Cadre {
  x: number
  y: number
  w: number
  h: number
}

export const CADRE_CARTE: Cadre = { x: -6, y: -6, w: 1444, h: 1276 }
export const ASPECT_CARTE = CADRE_CARTE.w / CADRE_CARTE.h
export const ECHELLE_CARTE_MIN = 0.75
export const ECHELLE_CARTE_MAX = 24

export function cadrerSansReduire(
  cible: Cadre,
  conteneur: { w: number; h: number },
  marge = 32,
): { k: number; tx: number; ty: number } {
  const wUtile = Math.max(1, conteneur.w - marge * 2)
  const hUtile = Math.max(1, conteneur.h - marge * 2)
  const k = Math.min(
    ECHELLE_CARTE_MAX,
    Math.max(ECHELLE_CARTE_MIN, Math.min(wUtile / Math.max(1, cible.w), hUtile / Math.max(1, cible.h))),
  )
  const cx = cible.x + cible.w / 2
  const cy = cible.y + cible.h / 2
  return {
    k,
    tx: conteneur.w / 2 - cx * k,
    ty: conteneur.h / 2 - cy * k,
  }
}

export function transformationCamera(
  conteneur: { w: number; h: number },
  vue: { k: number; tx: number; ty: number },
): { echelle: number; ox: number; oy: number } {
  const base = Math.min(
    Math.max(1, conteneur.w) / CADRE_CARTE.w,
    Math.max(1, conteneur.h) / CADRE_CARTE.h,
  )
  const decalX = (conteneur.w - CADRE_CARTE.w * base) / 2
  const decalY = (conteneur.h - CADRE_CARTE.h * base) / 2
  return {
    echelle: base * vue.k,
    ox: (decalX - CADRE_CARTE.x * base) * vue.k + vue.tx,
    oy: (decalY - CADRE_CARTE.y * base) * vue.k + vue.ty,
  }
}

export function transformationCalque(vue: { k: number; tx: number; ty: number }): string {
  return `translate(${vue.tx.toFixed(2)}, ${vue.ty.toFixed(2)}) scale(${vue.k.toFixed(4)})`
}

export interface PointSeparation {
  id: string
  x: number
  y: number
}

export function ecarterPoints<T extends PointSeparation>(
  points: readonly T[],
  distanceMin: number,
  iterations = 8,
): (T & { ax: number; ay: number })[] {
  const copies = points.map((p) => ({ ...p, ax: p.x, ay: p.y }))
  if (copies.length <= 1 || distanceMin <= 0) return copies

  for (let tour = 0; tour < iterations; tour += 1) {
    for (let i = 0; i < copies.length; i += 1) {
      for (let j = i + 1; j < copies.length; j += 1) {
        const a = copies[i]
        const b = copies[j]
        let dx = b.ax - a.ax
        let dy = b.ay - a.ay
        let dist = Math.hypot(dx, dy)
        if (dist >= distanceMin) continue
        if (dist < 0.001) {
          const angle = ((i * 7 + j * 13) % 12) * ((Math.PI * 2) / 12)
          dx = Math.cos(angle)
          dy = Math.sin(angle)
          dist = 1
        }
        const pousse = (distanceMin - dist) * 0.5
        const ux = (dx / dist) * pousse
        const uy = (dy / dist) * pousse
        a.ax -= ux
        a.ay -= uy
        b.ax += ux
        b.ay += uy
      }
    }
  }
  return copies
}
