import { readFileSync } from "node:fs"
import { preparerLot } from "@/lib/donnees/note-privee"
import type { Arbre } from "@/lib/types"

export function lireExportArbre(chemin: string): Arbre {
  const brut = JSON.parse(readFileSync(chemin, "utf8")) as { arbre?: unknown }
  const { arbre } = preparerLot(brut.arbre ?? brut)
  return {
    ...arbre,
    personnes: arbre.personnes.map((personne) => ({
      ...personne,
      notes: [],
      sources: [],
      texte: "",
    })),
  }
}
