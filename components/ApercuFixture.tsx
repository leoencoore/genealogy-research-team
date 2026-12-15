"use client"

import Link from "next/link"

export function ApercuFixture({ active }: { active: string }) {
  if (process.env.NODE_ENV === "production") return null
  return (
    <div
      style={{
        padding: "0.4rem 1rem",
        background: "var(--probable-clair)",
        borderBottom: "1px solid var(--papier-bord)",
        fontSize: "0.82rem",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
      }}
    >
      <span>Aperçu local — jeu de données actif : {active}</span>
      <Link href="/">Retour à l&apos;arbre</Link>
    </div>
  )
}
