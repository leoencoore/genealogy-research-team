"use client"

import { useState } from "react"
import { DocumentArchive } from "@/components/DocumentArchive"
import { IconeActe, IconeLienExterne } from "@/components/Icones"
import { Visionneuse } from "@/components/Visionneuse"
import type { SourceAffichee } from "@/lib/sources"

export function CarteSource({ source }: { source: SourceAffichee }) {
  const [ouverte, setOuverte] = useState(false)

  return (
    <div className="carte-source">
      <div className="carte-source-entete">
        <DocumentArchive type={source.type} depot={source.depot} />
        {source.vue != null && (
          <span style={{ fontSize: "0.76rem", color: "var(--encre-effacee)" }}>vue {source.vue}</span>
        )}
      </div>

      <p className="carte-source-texte">{source.texte}</p>

      {(source.image || source.liens.length > 0) && (
        <div className="carte-source-actions">
          {source.image && (
            <button
              type="button"
              className="bouton-visionneuse"
              onClick={() => setOuverte(true)}
            >
              <IconeActe taille={13} />
              Consulter la copie numérisée
            </button>
          )}
          {source.liens.map((lien) => (
            <a
              key={lien.url}
              href={lien.url}
              target="_blank"
              rel="noopener noreferrer"
              className="lien-archive"
            >
              <span>{lien.libelle}</span>
              <IconeLienExterne taille={12} />
            </a>
          ))}
        </div>
      )}

      {ouverte && source.image && (
        <Visionneuse
          image={source.image}
          legende={source.texte}
          onFermer={() => setOuverte(false)}
        />
      )}
    </div>
  )
}
