"use client"

import { useEffect, useId, useRef, useState, type ReactNode } from "react"
import { createPortal } from "react-dom"

export function Info({ label = "Explication", children }: { label?: string; children: ReactNode }) {
  const id = useId()
  const btnRef = useRef<HTMLButtonElement>(null)
  const bulleRef = useRef<HTMLDivElement>(null)
  const [ouvert, setOuvert] = useState(false)
  const [pos, setPos] = useState<{ top: number; left: number }>({ top: 0, left: 0 })

  useEffect(() => {
    if (!ouvert) return
    function replacer() {
      const btn = btnRef.current
      if (!btn) return
      const rect = btn.getBoundingClientRect()
      const largeur = Math.min(300, window.innerWidth - 24)
      const left = Math.max(12, Math.min(window.innerWidth - largeur - 12, rect.left + rect.width / 2 - largeur / 2))
      const top = rect.bottom + 8
      setPos({ top, left })
    }
    replacer()
    function clicExterieur(e: MouseEvent) {
      const cible = e.target as Node
      if (btnRef.current?.contains(cible) || bulleRef.current?.contains(cible)) return
      setOuvert(false)
    }
    function clavier(e: KeyboardEvent) {
      if (e.key === "Escape") setOuvert(false)
    }
    window.addEventListener("resize", replacer)
    window.addEventListener("scroll", replacer, true)
    document.addEventListener("mousedown", clicExterieur)
    document.addEventListener("keydown", clavier)
    return () => {
      window.removeEventListener("resize", replacer)
      window.removeEventListener("scroll", replacer, true)
      document.removeEventListener("mousedown", clicExterieur)
      document.removeEventListener("keydown", clavier)
    }
  }, [ouvert])

  return (
    <span className="info-bulle-wrap">
      <button
        ref={btnRef}
        type="button"
        className="info-bulle-declencheur"
        aria-label={label}
        aria-expanded={ouvert}
        aria-controls={ouvert ? id : undefined}
        onClick={(e) => {
          e.stopPropagation()
          setOuvert((v) => !v)
        }}
      >
        i
      </button>
      {ouvert &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            ref={bulleRef}
            id={id}
            role="tooltip"
            className="info-bulle-contenu"
            style={{ top: pos.top, left: pos.left }}
          >
            {children}
          </div>,
          document.body,
        )}
    </span>
  )
}
