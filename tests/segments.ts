import type { Disposition } from "@/lib/layout"

export interface Segment {
  x1: number
  y1: number
  x2: number
  y2: number
  famille: string
}

export function cartesQuiSeChevauchent(d: Disposition): [string, string][] {
  const collisions: [string, string][] = []
  for (let i = 0; i < d.cartes.length; i += 1) {
    for (let j = i + 1; j < d.cartes.length; j += 1) {
      const a = d.cartes[i]
      const b = d.cartes[j]
      const chevX = a.x < b.x + b.largeur - 0.5 && b.x < a.x + a.largeur - 0.5
      const chevY = a.y < b.y + b.hauteur - 0.5 && b.y < a.y + a.hauteur - 0.5
      if (chevX && chevY) collisions.push([a.id, b.id])
    }
  }
  return collisions
}

export function extraireSegmentsFiliation(d: Disposition): Segment[] {
  const segments: Segment[] = []
  for (const u of d.unions) {
    if (!u.enfants.length) continue
    const railY = u.railY ?? u.origineY + 28
    const departY = u.symbole ? u.symbole.y : u.origineY
    segments.push({
      x1: u.origineX,
      y1: departY,
      x2: u.origineX,
      y2: railY,
      famille: u.id,
    })
    segments.push({
      x1: Math.min(u.origineX, ...u.enfants.map((e) => e.x)),
      y1: railY,
      x2: Math.max(u.origineX, ...u.enfants.map((e) => e.x)),
      y2: railY,
      famille: u.id,
    })
    for (const e of u.enfants) {
      segments.push({
        x1: e.x,
        y1: railY,
        x2: e.x,
        y2: e.y,
        famille: u.id,
      })
    }
  }
  return segments
}

function orientation(ax: number, ay: number, bx: number, by: number, cx: number, cy: number): number {
  const val = (by - ay) * (cx - bx) - (bx - ax) * (cy - by)
  if (Math.abs(val) < 0.01) return 0
  return val > 0 ? 1 : 2
}

export function segmentsSeCroisentStrictement(a: Segment, b: Segment): boolean {
  if (a.famille === b.famille) return false
  const o1 = orientation(a.x1, a.y1, a.x2, a.y2, b.x1, b.y1)
  const o2 = orientation(a.x1, a.y1, a.x2, a.y2, b.x2, b.y2)
  const o3 = orientation(b.x1, b.y1, b.x2, b.y2, a.x1, a.y1)
  const o4 = orientation(b.x1, b.y1, b.x2, b.y2, a.x2, a.y2)
  return o1 !== 0 && o2 !== 0 && o3 !== 0 && o4 !== 0 && o1 !== o2 && o3 !== o4
}

export function croisementsFiliation(d: Disposition): [string, string][] {
  const segs = extraireSegmentsFiliation(d)
  const croisements: [string, string][] = []
  for (let i = 0; i < segs.length; i += 1) {
    for (let j = i + 1; j < segs.length; j += 1) {
      if (segmentsSeCroisentStrictement(segs[i], segs[j])) {
        croisements.push([segs[i].famille, segs[j].famille])
      }
    }
  }
  return croisements
}
