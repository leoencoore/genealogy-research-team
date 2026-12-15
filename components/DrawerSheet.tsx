"use client"

import { useEffect, type ReactNode } from "react"
import { createPortal } from "react-dom"

export function DrawerSheet({
  ouvert,
  titre,
  onFermer,
  children,
}: {
  ouvert: boolean
  titre: string
  onFermer: () => void
  children: ReactNode
}) {
  useEffect(() => {
    if (!ouvert) return
    function clavier(e: KeyboardEvent) {
      if (e.key === "Escape") onFermer()
    }
    document.addEventListener("keydown", clavier)
    return () => document.removeEventListener("keydown", clavier)
  }, [ouvert, onFermer])

  if (!ouvert || typeof document === "undefined") return null

  return createPortal(
    <div>
      <div className="tiroir-overlay" onClick={onFermer} aria-hidden="true" />
      <div className="tiroir-contenu" role="dialog" aria-modal="true" aria-label={titre}>
        <div className="tiroir-poignee" aria-hidden="true" />
        <div style={{ flex: 1, minHeight: 0, overflowY: "auto" }}>{children}</div>
      </div>
    </div>,
    document.body,
  )
}
