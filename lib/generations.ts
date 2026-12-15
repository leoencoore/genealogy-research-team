import type { Arbre } from "@/lib/types"
import { ligneeDirecte } from "@/lib/visibilite"

export type TeinteGeneration = "complet" | "partiel" | "neutre"

export interface CompteGeneration {
  generation: number
  trouves: number
  possibles: number
  teinte: TeinteGeneration
}

/**
 * Places d'ancêtres à la génération n : 2^(n-1).
 * La personne racine, génération 1, occupe l'unique place.
 */
export function placesDuneGeneration(generation: number): number {
  if (!Number.isInteger(generation) || generation < 1) return 0
  let total = 1
  for (let rang = 1; rang < generation; rang += 1) {
    if (total > Number.MAX_SAFE_INTEGER / 2) return Number.MAX_SAFE_INTEGER
    total *= 2
  }
  return total
}

export function teinteDeGeneration(trouves: number, possibles: number): TeinteGeneration {
  if (possibles > 0 && trouves >= possibles) return "complet"
  if (trouves <= 0 || trouves * 4 < possibles) return "neutre"
  return "partiel"
}

export function comptesGenerations(arbre: Arbre): Map<number, CompteGeneration> {
  const lignee = ligneeDirecte(arbre)
  const parId = new Map(arbre.personnes.map((personne) => [personne.id, personne]))
  const trouves = new Map<number, number>()
  let plafond = 1
  for (const personne of arbre.personnes) plafond = Math.max(plafond, personne.generation)
  for (const id of lignee) {
    const personne = parId.get(id)
    if (!personne || personne.vide) continue
    trouves.set(personne.generation, (trouves.get(personne.generation) ?? 0) + 1)
  }
  const comptes = new Map<number, CompteGeneration>()
  for (let generation = 1; generation <= plafond; generation += 1) {
    const connus = trouves.get(generation) ?? 0
    const possibles = placesDuneGeneration(generation)
    comptes.set(generation, {
      generation,
      trouves: connus,
      possibles,
      teinte: teinteDeGeneration(connus, possibles),
    })
  }
  return comptes
}
