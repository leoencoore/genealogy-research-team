"use client"

import { useEffect, useState } from "react"
import { createPortal } from "react-dom"

export function Visionneuse({
  image,
  legende,
  onFermer,
}: {
  image: string
  legende: string
  onFermer: () => void
}) {
  const [zoom, setZoom] = useState(1)
  const url = `/api/archives/${encodeURIComponent(image)}`

  useEffect(() => {
    function clavier(e: KeyboardEvent) {
      if (e.key === "Escape") onFermer()
      if (e.key === "+" || e.key === "=") setZoom((z) => Math.min(3.5, Math.round((z + 0.25) * 100) / 100))
      if (e.key === "-") setZoom((z) => Math.max(0.5, Math.round((z - 0.25) * 100) / 100))
    }
    document.addEventListener("keydown", clavier)
    return () => document.removeEventListener("keydown", clavier)
  }, [onFermer])

  if (typeof document === "undefined") return null

  return createPortal(
    <div
      className="visionneuse-fond"
      role="dialog"
      aria-modal="true"
      aria-label={`Document d'archive : ${legende}`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onFermer()
      }}
    >
      <div className="visionneuse-barre">
        <span className="visionneuse-legende">{legende}</span>
        <div className="visionneuse-outils">
          <button
            type="button"
            className="visionneuse-bouton"
            onClick={() => setZoom((z) => Math.max(0.5, Math.round((z - 0.25) * 100) / 100))}
            aria-label="Dézoomer"
          >
            −
          </button>
          <button
            type="button"
            className="visionneuse-bouton"
            onClick={() => setZoom(1)}
            aria-label="Réinitialiser le zoom"
          >
            {Math.round(zoom * 100)} %
          </button>
          <button
            type="button"
            className="visionneuse-bouton"
            onClick={() => setZoom((z) => Math.min(3.5, Math.round((z + 0.25) * 100) / 100))}
            aria-label="Zoomer"
          >
            +
          </button>
          <a href={`${url}?telecharger=1`} className="visionneuse-bouton" download={image}>
            Télécharger
          </a>
          <button type="button" className="visionneuse-bouton" onClick={onFermer}>
            Fermer
          </button>
        </div>
      </div>

      <div className="visionneuse-scene">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={url}
          alt={legende}
          className="visionneuse-image"
          style={{ transform: `scale(${zoom})` }}
        />
      </div>
    </div>,
    document.body,
  )
}
