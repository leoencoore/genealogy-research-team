"use client"

import { useEffect, useRef } from "react"
import {
  couleurChaleur,
  densiteChaleur,
  dprPlafonne,
  intensiteChaleur,
  rayonChaleur,
} from "@/lib/carte/chaleur"
import { CADRE_CARTE } from "@/lib/carte/geometrie"
import type { PointCommuneCarte } from "@/lib/carte/lieux-carte"

export function CarteChaleur({
  communes,
  taille,
  vue,
}: {
  communes: readonly PointCommuneCarte[]
  taille: { w: number; h: number }
  vue: { x: number; y: number; k: number }
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || taille.w <= 0 || taille.h <= 0) return

    const dpr = dprPlafonne(typeof window !== "undefined" ? window.devicePixelRatio : 1)
    const echelleRendu = 0.5 * dpr
    const w = Math.max(1, Math.round(taille.w * echelleRendu))
    const h = Math.max(1, Math.round(taille.h * echelleRendu))
    canvas.width = w
    canvas.height = h

    const ctx = canvas.getContext("2d")
    if (!ctx) return
    ctx.clearRect(0, 0, w, h)
    if (!communes.length) return

    const baseScale = Math.min(taille.w / CADRE_CARTE.w, taille.h / CADRE_CARTE.h)
    const padX = (taille.w - CADRE_CARTE.w * baseScale) / 2
    const padY = (taille.h - CADRE_CARTE.h * baseScale) / 2

    const points = communes.map((c) => {
      const svgX = padX + c.x * baseScale
      const svgY = padY + c.y * baseScale
      const ecranX = vue.x + svgX * vue.k
      const ecranY = vue.y + svgY * vue.k
      return {
        x: ecranX * echelleRendu,
        y: ecranY * echelleRendu,
        poids: c.occurrences.length,
      }
    })

    const rayon = rayonChaleur(vue.k) * echelleRendu
    const { grille, max } = densiteChaleur(w, h, points, rayon)
    if (max <= 0) return

    const img = ctx.createImageData(w, h)
    const data = img.data
    for (let i = 0; i < grille.length; i += 1) {
      const t = intensiteChaleur(grille[i], max)
      if (t <= 0.02) continue
      const [r, g, b, a] = couleurChaleur(t)
      const p = i * 4
      data[p] = r
      data[p + 1] = g
      data[p + 2] = b
      data[p + 3] = a
    }
    ctx.putImageData(img, 0, 0)
  }, [communes, taille, vue])

  return <canvas ref={canvasRef} className="carte-chaleur-canvas" aria-hidden="true" />
}
