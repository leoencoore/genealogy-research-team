import { createHash } from "node:crypto"
import type { Arbre } from "@/lib/types"

function canonique(valeur: unknown): string {
  if (valeur === null || typeof valeur !== "object") {
    return JSON.stringify(valeur)
  }
  if (Array.isArray(valeur)) {
    return `[${valeur.map(canonique).join(",")}]`
  }
  const entrees = Object.entries(valeur as Record<string, unknown>)
    .filter(([, item]) => item !== undefined)
    .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
    .map(([cle, item]) => `${JSON.stringify(cle)}:${canonique(item)}`)
  return `{${entrees.join(",")}}`
}

export function serialiserCanonique(valeur: unknown): string {
  return canonique(valeur)
}

export function empreinteArbre(arbre: Arbre): string {
  return createHash("sha256").update(canonique(arbre), "utf8").digest("hex")
}
