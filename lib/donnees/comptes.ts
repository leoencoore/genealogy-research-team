import type { Comptes } from "@/lib/donnees/modele"
import type { Arbre } from "@/lib/types"

export const COMPTES_VIDES: Comptes = {
  personnes: 0,
  unions: 0,
  liens: 0,
  fratries: 0,
  sources: 0,
  sourcesChaine: 0,
  sourcesObjet: 0,
  notes: 0,
}

export function comptes(arbre: Arbre): Comptes {
  let sourcesChaine = 0
  let sourcesObjet = 0
  let notes = 0
  for (const personne of arbre.personnes) {
    notes += personne.notes.length
    for (const source of personne.sources) {
      if (typeof source === "string") sourcesChaine += 1
      else sourcesObjet += 1
    }
  }
  const liens = arbre.unions.reduce((total, union) => total + union.enfants.length, 0)
  return {
    personnes: arbre.personnes.length,
    unions: arbre.unions.length,
    liens,
    fratries: arbre.fratries.length,
    sources: sourcesChaine + sourcesObjet,
    sourcesChaine,
    sourcesObjet,
    notes,
  }
}

export function phraseComptes(details: { avant: Comptes; apres: Comptes }): string | null {
  const lignes: string[] = []
  const couples: [keyof Comptes, string][] = [
    ["personnes", "Personnes"],
    ["unions", "Unions"],
    ["fratries", "Fratries"],
    ["sources", "Sources"],
    ["notes", "Notes"],
  ]
  for (const [cle, titre] of couples) {
    const a = details.avant[cle]
    const b = details.apres[cle]
    if (a !== b) lignes.push(`${titre} ${a} puis ${b}`)
  }
  if (lignes.length === 0) return null
  return lignes.join(", ")
}
