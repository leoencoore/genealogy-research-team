import { estHorsArchive, texteAffiche } from "@/lib/fiche"
import { comptesGenerations } from "@/lib/generations"
import { idsHomonymes, nomDistingue } from "@/lib/homonymes"
import { departementsConnus } from "@/lib/lieux"
import { metadonneesSource, preparerSource, type SourceAffichee } from "@/lib/sources"
import type { Arbre, Statut } from "@/lib/types"
import { ligneeDirecte } from "@/lib/visibilite"

export interface Citation {
  source: SourceAffichee
  personnes: { id: string; nom: string; generation: number }[]
}

export function bilanSources(arbre: Arbre) {
  const citations = preparerRegistre(arbre)
  const documentees = new Set(citations.flatMap((c) => c.personnes.map((p) => p.id)))
  const statuts: Record<Statut, number> = { prouve: 0, probable: 0, inconnu: 0, "non-precise": 0 }
  const homonymes = idsHomonymes(arbre.personnes)
  const lignee = arbre.personnes.some((p) => p.generation === 1) ? ligneeDirecte(arbre) : new Set<string>()
  const pistes = []
  const parGeneration = new Map<number, number>()
  for (const personne of arbre.personnes) {
    if (personne.vide) continue
    const { id, statut, generation } = personne
    statuts[statut]++
    if (!lignee.has(id)) continue
    const sansArchive = !documentees.has(id)
    if (!sansArchive) parGeneration.set(generation, (parGeneration.get(generation) ?? 0) + 1)
    if (generation > 1 && (sansArchive || statut === "probable")) {
      pistes.push({
        id,
        nom: nomDistingue(personne, homonymes),
        generation,
        sansArchive,
        probable: statut === "probable",
      })
    }
  }
  const couverture = lignee.size
    ? [...comptesGenerations(arbre).values()].map(({ generation, trouves, possibles }) => ({
        generation,
        trouves,
        possibles,
        avecArchive: parGeneration.get(generation) ?? 0,
      }))
    : []
  return {
    citations,
    statuts,
    couverture,
    pistes: pistes.sort((a, b) => a.generation - b.generation),
    images: new Set(citations.flatMap(({ source }) => (source.image ? [source.image] : []))).size,
    liens: new Set(citations.flatMap(({ source }) => source.liens.map((l) => l.url))).size,
  }
}

export function preparerRegistre(arbre: Arbre): Citation[] {
  const connus = departementsConnus(arbre)
  const homonymes = idsHomonymes(arbre.personnes)
  const citations = new Map<string, Citation>()
  for (const personne of arbre.personnes) {
    if (personne.vide || !personne.sources.length) continue
    const nom = nomDistingue(personne, homonymes)
    for (const reference of personne.sources) {
      const brut = typeof reference === "string" ? reference : reference.texte
      const texte = texteAffiche(brut)
      if (!texte || estHorsArchive(brut) || estHorsArchive(texte)) continue
      const source = preparerSource(typeof reference === "string" ? texte : { ...reference, texte }, connus)
      const cle = JSON.stringify([source.texte, source.liens, source.vue, source.image])
      const citation = citations.get(cle) ?? { source, personnes: [] }
      if (!citation.personnes.some((p) => p.id === personne.id)) {
        citation.personnes.push({ id: personne.id, nom, generation: personne.generation })
      }
      citations.set(cle, citation)
    }
  }
  return [...citations.values()].sort(
    (a, b) =>
      Number(Boolean(b.source.image)) - Number(Boolean(a.source.image)) ||
      a.source.texte.localeCompare(b.source.texte, "fr", { numeric: true }),
  )
}

export interface FiltresRegistre {
  recherche: string
  type: string
  depot: string
  image: boolean
  lien: boolean
  generation: string
}

export const DEPOT_INCONNU = "Dépôt non précisé"

function normaliser(texte: string) {
  return texte
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/œ/g, "oe")
    .replace(/[^a-z0-9]/g, "")
}

export function filtrerRegistre(citations: Citation[], filtres: FiltresRegistre) {
  const mots = filtres.recherche.split(/\s+/).map(normaliser).filter(Boolean)
  return citations.filter(({ source, personnes }) => {
    if (filtres.image && !source.image) return false
    if (filtres.lien && !source.liens.length) return false
    const fiches = personnes.filter((p) => !filtres.generation || p.generation === Number(filtres.generation))
    if (!fiches.length) return false
    const { type, depot, vue } = metadonneesSource(source)
    if (filtres.type && type !== filtres.type) return false
    if (filtres.depot && (depot ?? DEPOT_INCONNU) !== filtres.depot) return false
    const champs = [source.texte, vue ? `vue ${vue}` : "", ...fiches.map((p) => p.nom)].map(normaliser)
    return mots.every((mot) => champs.some((champ) => champ.includes(mot)))
  })
}
