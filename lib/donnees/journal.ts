import { COMPTES_VIDES, comptes, phraseComptes } from "@/lib/donnees/comptes"
import { empreinteArbre, serialiserCanonique } from "@/lib/donnees/empreinte"
import type { DetailsModification } from "@/lib/donnees/modele"
import type { Arbre } from "@/lib/types"

export { phraseComptes }

function nomCourt(id: string, parId: Map<string, { prenoms: string; nom: string }>): string {
  const fiche = parId.get(id)
  if (!fiche) return id
  const texte = [fiche.prenoms, fiche.nom].filter(Boolean).join(" ").trim()
  return texte ? `${texte} (${id})` : id
}

function diffCollection<T extends { id: string }>(
  avant: T[],
  apres: T[],
  libelle: (id: string) => string,
): { ajoutees: string[]; modifiees: string[]; supprimees: string[] } {
  const mapAvant = new Map(avant.map((item) => [item.id, serialiserCanonique(item)]))
  const mapApres = new Map(apres.map((item) => [item.id, serialiserCanonique(item)]))
  const ajoutees: string[] = []
  const modifiees: string[] = []
  const supprimees: string[] = []

  for (const [id, json] of mapApres) {
    const precedent = mapAvant.get(id)
    if (precedent === undefined) ajoutees.push(libelle(id))
    else if (precedent !== json) modifiees.push(libelle(id))
  }
  for (const id of mapAvant.keys()) {
    if (!mapApres.has(id)) supprimees.push(libelle(id))
  }
  return { ajoutees, modifiees, supprimees }
}

export function decrireModification(avant: Arbre | null, apres: Arbre): DetailsModification {
  const noms = new Map<string, { prenoms: string; nom: string }>()
  for (const personne of avant?.personnes ?? []) noms.set(personne.id, personne)
  for (const personne of apres.personnes) noms.set(personne.id, personne)
  const libellePersonne = (id: string) => nomCourt(id, noms)

  return {
    avant: avant ? comptes(avant) : { ...COMPTES_VIDES },
    apres: comptes(apres),
    empreinteAvant: avant ? empreinteArbre(avant) : null,
    empreinteApres: empreinteArbre(apres),
    personnes: diffCollection(avant?.personnes ?? [], apres.personnes, libellePersonne),
    unions: diffCollection(avant?.unions ?? [], apres.unions, (id) => id),
    fratries: diffCollection(avant?.fratries ?? [], apres.fratries, (id) => id),
  }
}
