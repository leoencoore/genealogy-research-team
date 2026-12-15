import { ErreurDonnees } from "@/lib/donnees/erreurs"
import { validerArbre } from "@/lib/donnees/valider"
import type { Arbre } from "@/lib/types"

export const SQL_LIRE_NOTES_PRIVEES =
  "SELECT personne_id, note_privee FROM personne_notes_privees ORDER BY personne_id"

export const SQL_INSERER_NOTE_PRIVEE =
  "INSERT INTO personne_notes_privees (personne_id, note_privee) VALUES ($1, $2)"

export function preparerLot(valeur: unknown): {
  arbre: Arbre
  notesPrivees: Map<string, string>
} {
  if (!valeur || typeof valeur !== "object" || Array.isArray(valeur)) {
    return { arbre: validerArbre(valeur), notesPrivees: new Map() }
  }
  const entree = valeur as Record<string, unknown>
  if (!Array.isArray(entree.personnes)) {
    return { arbre: validerArbre(valeur), notesPrivees: new Map() }
  }
  const notesPrivees = new Map<string, string>()
  const personnes = entree.personnes.map((item, idx) => {
    if (!item || typeof item !== "object" || Array.isArray(item)) return item
    const copie = { ...(item as Record<string, unknown>) }
    if ("notePrivee" in copie) {
      const brute = copie.notePrivee
      delete copie.notePrivee
      if (brute !== undefined) {
        if (typeof brute !== "string") {
          throw new ErreurDonnees(
            "validation",
            `arbre.personnes[${idx}].notePrivee : chaîne attendue`,
          )
        }
        if (typeof copie.id === "string" && brute.length > 0) {
          notesPrivees.set(copie.id, brute)
        }
      }
    }
    return copie
  })
  const arbre = validerArbre({ ...entree, personnes })
  return { arbre, notesPrivees }
}

export function composerExport(arbre: Arbre, notesPrivees: ReadonlyMap<string, string>): unknown {
  if (notesPrivees.size === 0) return arbre
  return {
    ...arbre,
    personnes: arbre.personnes.map((personne) => {
      const notePrivee = notesPrivees.get(personne.id)
      return notePrivee !== undefined ? { ...personne, notePrivee } : personne
    }),
  }
}

export function notesPriveesEgales(
  a: ReadonlyMap<string, string>,
  b: ReadonlyMap<string, string>,
): boolean {
  if (a.size !== b.size) return false
  for (const [id, texte] of a) {
    if (b.get(id) !== texte) return false
  }
  return true
}
