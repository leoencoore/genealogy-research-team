import { nomCommuneDuLieu, resoudreCommune } from "@/lib/carte/communes"
import { indiqueItalie, provinceParCode, provinceParNom, regionDeLaProvince } from "@/lib/carte/italie"
import { projeter } from "@/lib/carte/projection"
import { regionDuDepartement } from "@/lib/carte/regions"
import { departementDe, nomDepartement } from "@/lib/lieux"
import type { Arbre } from "@/lib/types"

export type TypeEvenementCarte = "naissance" | "mariage" | "deces"

export interface OccurrenceCarte {
  personneId: string
  generation: number
  type: TypeEvenementCarte
  annee?: number
  lieuBrut: string
  commune: string
  zoneCode: string
  zoneNom: string
  regionCode: string
  pays: "france" | "italie" | "hors-carte"
  x?: number
  y?: number
}

function extraireAnnee(date?: string): number | undefined {
  if (!date) return undefined
  const m = date.match(/\b(1\d{3}|20\d{2})\b/)
  return m ? Number(m[1]) : undefined
}

export function classerLieu(
  lieuBrut: string,
  personneId = "",
  generation = 1,
  type: TypeEvenementCarte = "naissance",
  date?: string,
): OccurrenceCarte | null {
  const propre = lieuBrut.trim()
  if (!propre) return null
  const communeNom = nomCommuneDuLieu(propre) ?? propre
  const annee = extraireAnnee(date)

  if (/martinique|guadeloupe|réunion|guyane|mayotte|algérie|tunisie|maroc|belgique|suisse/i.test(propre)) {
    return {
      personneId,
      generation,
      type,
      ...(annee && { annee }),
      lieuBrut: propre,
      commune: communeNom,
      zoneCode: "HORS",
      zoneNom: propre,
      regionCode: "HORS",
      pays: "hors-carte",
    }
  }

  const resolue = resoudreCommune(communeNom)
  if (resolue?.codeDepartement.startsWith("IT-") || indiqueItalie(propre)) {
    const codeProv =
      resolue?.codeDepartement ??
      provinceParNom(communeNom)?.code ??
      "IT-FI"
    const meta = provinceParCode(codeProv)
    const reg = regionDeLaProvince(codeProv)
    const pt = resolue ? projeter(resolue.longitude, resolue.latitude) : null
    return {
      personneId,
      generation,
      type,
      ...(annee && { annee }),
      lieuBrut: propre,
      commune: resolue?.nom ?? communeNom,
      zoneCode: codeProv,
      zoneNom: meta ? `${meta.nom} (Italie)` : "Italie",
      regionCode: reg?.code ?? "IT-52",
      pays: "italie",
      ...(pt && { x: pt.x, y: pt.y }),
    }
  }

  const dep = departementDe(propre) ?? resolue?.codeDepartement
  if (dep && !dep.startsWith("IT-")) {
    const reg = regionDuDepartement(dep)?.code ?? "11"
    const pt = resolue ? projeter(resolue.longitude, resolue.latitude) : null
    return {
      personneId,
      generation,
      type,
      ...(annee && { annee }),
      lieuBrut: propre,
      commune: resolue?.nom ?? communeNom,
      zoneCode: dep,
      zoneNom: nomDepartement(dep) ?? dep,
      regionCode: reg,
      pays: "france",
      ...(pt && { x: pt.x, y: pt.y }),
    }
  }

  return {
    personneId,
    generation,
    type,
    ...(annee && { annee }),
    lieuBrut: propre,
    commune: communeNom,
    zoneCode: "HORS",
    zoneNom: propre,
    regionCode: "HORS",
    pays: "hors-carte",
  }
}

export function extraireOccurrences(
  arbre: Arbre,
  typesActifs: ReadonlySet<TypeEvenementCarte> = new Set(["naissance", "mariage", "deces"]),
  idsRetenus?: ReadonlySet<string>,
): OccurrenceCarte[] {
  const res: OccurrenceCarte[] = []
  for (const p of arbre.personnes) {
    if (p.vide) continue
    if (idsRetenus && !idsRetenus.has(p.id)) continue
    if (typesActifs.has("naissance") && p.naissance?.lieu) {
      const occ = classerLieu(p.naissance.lieu, p.id, p.generation, "naissance", p.naissance.date)
      if (occ) res.push(occ)
    }
    if (typesActifs.has("deces") && p.deces?.lieu) {
      const occ = classerLieu(p.deces.lieu, p.id, p.generation, "deces", p.deces.date)
      if (occ) res.push(occ)
    }
  }
  if (typesActifs.has("mariage")) {
    const parId = new Map(arbre.personnes.map((p) => [p.id, p]))
    for (const u of arbre.unions) {
      if (!u.lieu) continue
      for (const pid of u.partenaires) {
        if (idsRetenus && !idsRetenus.has(pid)) continue
        const p = parId.get(pid)
        if (!p || p.vide) continue
        const occ = classerLieu(u.lieu, p.id, p.generation, "mariage", u.date)
        if (occ) res.push(occ)
      }
    }
  }
  return res
}

export function parDepartement(occurrences: readonly OccurrenceCarte[]): Map<string, OccurrenceCarte[]> {
  const m = new Map<string, OccurrenceCarte[]>()
  for (const o of occurrences) {
    if (o.pays === "hors-carte") continue
    const l = m.get(o.zoneCode) ?? []
    l.push(o)
    m.set(o.zoneCode, l)
  }
  return m
}

export function parRegion(occurrences: readonly OccurrenceCarte[]): Map<string, OccurrenceCarte[]> {
  const m = new Map<string, OccurrenceCarte[]>()
  for (const o of occurrences) {
    if (o.pays === "hors-carte") continue
    const l = m.get(o.regionCode) ?? []
    l.push(o)
    m.set(o.regionCode, l)
  }
  return m
}

export interface PointCommuneCarte {
  cle: string
  commune: string
  zoneCode: string
  zoneNom: string
  pays: "france" | "italie"
  x: number
  y: number
  occurrences: OccurrenceCarte[]
  personnesIds: string[]
}

export function parCommune(occurrences: readonly OccurrenceCarte[]): PointCommuneCarte[] {
  const m = new Map<string, PointCommuneCarte>()
  for (const o of occurrences) {
    if (o.pays === "hors-carte" || o.x == null || o.y == null) continue
    const cle = `${o.zoneCode}:${o.commune}`
    const existant = m.get(cle)
    if (existant) {
      existant.occurrences.push(o)
      if (!existant.personnesIds.includes(o.personneId)) existant.personnesIds.push(o.personneId)
    } else {
      m.set(cle, {
        cle,
        commune: o.commune,
        zoneCode: o.zoneCode,
        zoneNom: o.zoneNom,
        pays: o.pays,
        x: o.x,
        y: o.y,
        occurrences: [o],
        personnesIds: [o.personneId],
      })
    }
  }
  return [...m.values()].sort(
    (a, b) => b.personnesIds.length - a.personnesIds.length || a.commune.localeCompare(b.commune, "fr"),
  )
}

export function parEncart(occurrences: readonly OccurrenceCarte[]): OccurrenceCarte[] {
  return occurrences.filter((o) => o.pays === "hors-carte")
}

export function nombreSurCarte(occurrences: readonly OccurrenceCarte[]): number {
  return new Set(occurrences.filter((o) => o.pays !== "hors-carte").map((o) => o.personneId)).size
}

export function nombreHorsCarte(occurrences: readonly OccurrenceCarte[]): number {
  return new Set(occurrences.filter((o) => o.pays === "hors-carte").map((o) => o.personneId)).size
}
