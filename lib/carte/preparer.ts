import {
  extraireOccurrences,
  nombreHorsCarte,
  nombreSurCarte,
  parCommune,
  parDepartement,
  parEncart,
  parRegion,
  type OccurrenceCarte,
  type PointCommuneCarte,
  type TypeEvenementCarte,
} from "@/lib/carte/lieux-carte"
import type { Arbre } from "@/lib/types"
import { ligneeDirecte } from "@/lib/visibilite"

export type NiveauZoomCarte = "regions" | "departements" | "communes"

export function palier(echelle: number): NiveauZoomCarte {
  if (echelle < 1.35) return "regions"
  if (echelle < 2.6) return "departements"
  return "communes"
}

export interface FiltresCarte {
  perimetre: "toutes" | "lignee" | "sang"
  types: ReadonlySet<TypeEvenementCarte>
  generation: number | null
}

export interface SyntheseZone {
  code: string
  nom: string
  occurrences: OccurrenceCarte[]
  personnesIds: string[]
  communes: PointCommuneCarte[]
}

export function detailZone(
  code: string,
  nom: string,
  occurrences: readonly OccurrenceCarte[],
): SyntheseZone {
  const sous = occurrences.filter((o) => o.zoneCode === code || o.regionCode === code)
  const personnesIds = [...new Set(sous.map((o) => o.personneId))]
  const communes = parCommune(sous)
  return { code, nom, occurrences: sous, personnesIds, communes }
}

export function preparerCarte(arbre: Arbre, filtres: FiltresCarte) {
  const lignee = filtres.perimetre === "lignee" ? ligneeDirecte(arbre) : null
  const retenus = new Set(
    arbre.personnes
      .filter((p) => {
        if (p.vide) return false
        if (lignee && !lignee.has(p.id)) return false
        if (filtres.perimetre === "sang" && p.lienSang === false) return false
        if (filtres.generation != null && p.generation !== filtres.generation) return false
        return true
      })
      .map((p) => p.id),
  )

  const occurrences = extraireOccurrences(arbre, filtres.types, retenus)
  return {
    occurrences,
    parDepartement: parDepartement(occurrences),
    parRegion: parRegion(occurrences),
    communes: parCommune(occurrences),
    horsCarte: parEncart(occurrences),
    surCarteCount: nombreSurCarte(occurrences),
    horsCarteCount: nombreHorsCarte(occurrences),
  }
}
