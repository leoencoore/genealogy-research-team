import { departementDe, nomDepartement } from "@/lib/lieux"
import {
  CATEGORIES,
  couleurDe,
  motifsTries,
  normaliserProfession,
  type IdCategorie,
} from "@/lib/professions/dictionnaire"
import type { Arbre, Personne, Sexe } from "@/lib/types"
import { ligneeDirecte } from "@/lib/visibilite"

export type PerimetreStatistiques = "toutes" | "lignee" | "sang"
export type SexeFiltre = "tous" | "homme" | "femme"

export interface FiltresStatistiques {
  perimetre: PerimetreStatistiques
  sexe: SexeFiltre
  generation: number | null
  categorie: IdCategorie | null
  metier: string | null
  lieu: string | null
}

export const FILTRES_DEFAUT: FiltresStatistiques = {
  perimetre: "toutes",
  sexe: "tous",
  generation: null,
  categorie: null,
  metier: null,
  lieu: null,
}

export function lireFiltres(params: Record<string, string | string[] | undefined>): FiltresStatistiques {
  const un = (cle: string) => {
    const v = params[cle]
    return Array.isArray(v) ? v[0] : v
  }
  const perimetreBrut = un("perimetre")
  const perimetre: PerimetreStatistiques =
    perimetreBrut === "lignee" || perimetreBrut === "sang" ? perimetreBrut : "toutes"
  const sexeBrut = un("sexe")
  const sexe: SexeFiltre = sexeBrut === "homme" || sexeBrut === "femme" ? sexeBrut : "tous"
  const genBrut = Number(un("gen"))
  const generation = Number.isInteger(genBrut) && genBrut >= 1 && genBrut <= 20 ? genBrut : null
  const catBrut = un("cat")
  const categorie = CATEGORIES.find((c) => c.id === catBrut)?.id ?? null
  const metier = un("metier")?.trim() || null
  const lieu = un("lieu")?.trim() || null
  return { perimetre, sexe, generation, categorie, metier, lieu }
}

export interface MentionMetier {
  canonique: string
  categorie: IdCategorie
}

const COUPURES = /\s*(?:,|;|\/|\bpuis\b|\bavant\b|\bensuite\b|\bet\b)\s*/i

function nettoyerBrut(brut: string): string {
  return brut
    .replace(/\([^)]*\)/g, " ")
    .replace(/\[[^\]]*\]/g, " ")
    .replace(/\b\d{4}\b/g, " ")
    .replace(/\s+/g, " ")
    .trim()
}

export function analyserProfession(brut?: string): {
  mentions: MentionMetier[]
  inconnus: string[]
} {
  if (!brut || !brut.trim()) return { mentions: [], inconnus: [] }
  const mentions: MentionMetier[] = []
  const inconnus: string[] = []
  const vus = new Set<string>()
  const segments = nettoyerBrut(brut).split(COUPURES).map((s) => s.trim()).filter(Boolean)
  for (const segment of segments) {
    const norm = normaliserProfession(segment)
    if (!norm) continue
    const trouve = motifsTries.find(({ motif }) => {
      const reg = new RegExp(`(?:^| )${motif}(?: |$)`)
      return reg.test(norm)
    })
    if (trouve) {
      if (!vus.has(trouve.canonique)) {
        vus.add(trouve.canonique)
        mentions.push({ canonique: trouve.canonique, categorie: trouve.categorie })
      }
    } else {
      inconnus.push(segment)
    }
  }
  return { mentions, inconnus }
}

function zonePersonne(personne: Personne, unions: Arbre["unions"]): string | null {
  const lieux = [
    personne.naissance?.lieu,
    personne.deces?.lieu,
    ...unions.filter((u) => u.partenaires.includes(personne.id)).map((u) => u.lieu),
  ].filter((l): l is string => Boolean(l && l.trim()))

  for (const lieu of lieux) {
    const code = departementDe(lieu)
    if (code) {
      const nom = nomDepartement(code)
      return nom ? `${nom} (${code})` : code
    }
    if (/italie|florence|fiesole|sienne|toscane/i.test(lieu)) return "Italie"
    if (/martinique|outre-mer/i.test(lieu)) return "Outre-mer"
  }
  return null
}

export function filtrerPersonnes(arbre: Arbre, filtres: FiltresStatistiques): Personne[] {
  const lignee = filtres.perimetre === "lignee" ? ligneeDirecte(arbre) : null
  return arbre.personnes.filter((personne) => {
    if (personne.vide) return false
    if (lignee && !lignee.has(personne.id)) return false
    if (filtres.perimetre === "sang" && personne.lienSang === false) return false
    if (filtres.sexe !== "tous" && personne.sexe !== filtres.sexe) return false
    if (filtres.generation != null && personne.generation !== filtres.generation) return false
    if (filtres.lieu) {
      const zone = zonePersonne(personne, arbre.unions)
      if (zone !== filtres.lieu) return false
    }
    if (filtres.categorie || filtres.metier) {
      const { mentions } = analyserProfession(personne.profession)
      if (!mentions.length) return false
      if (filtres.categorie && !mentions.some((m) => m.categorie === filtres.categorie)) return false
      if (filtres.metier && !mentions.some((m) => m.canonique === filtres.metier)) return false
    }
    return true
  })
}

export interface LigneCategorie {
  id: IdCategorie
  libelle: string
  couleur: string
  personnes: number
  part: number
}

export interface LigneMetier {
  canonique: string
  categorie: IdCategorie
  libelleCategorie: string
  couleur: string
  personnes: number
  hommes: number
  femmes: number
}

export interface ColonneGeneration {
  generation: number
  renseignees: number
  nonRenseignees: number
  segments: { categorie: IdCategorie; libelle: string; couleur: string; compte: number }[]
}

export interface LigneGenre {
  sexe: Sexe
  libelle: string
  renseignees: number
  total: number
  principaux: { canonique: string; compte: number }[]
}

export interface LigneLieu {
  zone: string
  renseignees: number
  dominante: { id: IdCategorie; libelle: string; couleur: string; compte: number } | null
  principaux: { canonique: string; compte: number }[]
}

export interface FicheMetier {
  personne: Personne
  mentions: MentionMetier[]
  zone: string | null
}

export interface ResultatStatistiques {
  totalArbre: number
  retenues: number
  renseignees: number
  sansProfession: number
  couverture: number
  categoriesPresentes: number
  metiersDistincts: number
  categories: LigneCategorie[]
  metiers: LigneMetier[]
  generations: ColonneGeneration[]
  genres: LigneGenre[]
  lieux: LigneLieu[]
  fiches: FicheMetier[]
  generationsDisponibles: number[]
  inconnus: { id: string; brut: string; segment: string }[]
}

export function calculerStatistiques(arbre: Arbre, filtres: FiltresStatistiques = FILTRES_DEFAUT): ResultatStatistiques {
  const nonVides = arbre.personnes.filter((p) => !p.vide)
  const generationsDisponibles = [...new Set(nonVides.map((p) => p.generation))].sort((a, b) => a - b)
  const personnes = filtrerPersonnes(arbre, filtres)

  const parCategorie = new Map<IdCategorie, Set<string>>()
  const parMetier = new Map<string, { categorie: IdCategorie; ids: Set<string>; hommes: Set<string>; femmes: Set<string> }>()
  const inconnus: { id: string; brut: string; segment: string }[] = []
  const fiches: FicheMetier[] = []

  let renseignees = 0
  let sansProfession = 0

  for (const personne of personnes) {
    const { mentions, inconnus: segmentsInconnus } = analyserProfession(personne.profession)
    for (const segment of segmentsInconnus) {
      inconnus.push({ id: personne.id, brut: personne.profession ?? "", segment })
    }
    const zone = zonePersonne(personne, arbre.unions)
    fiches.push({ personne, mentions, zone })

    if (mentions.length > 0) {
      renseignees += 1
      if (personne.profession && /sans profession/i.test(personne.profession)) {
        sansProfession += 1
      }
      for (const m of mentions) {
        const setCat = parCategorie.get(m.categorie) ?? new Set<string>()
        setCat.add(personne.id)
        parCategorie.set(m.categorie, setCat)

        const entree = parMetier.get(m.canonique) ?? {
          categorie: m.categorie,
          ids: new Set<string>(),
          hommes: new Set<string>(),
          femmes: new Set<string>(),
        }
        entree.ids.add(personne.id)
        if (personne.sexe === "homme") entree.hommes.add(personne.id)
        if (personne.sexe === "femme") entree.femmes.add(personne.id)
        parMetier.set(m.canonique, entree)
      }
    }
  }

  const categories: LigneCategorie[] = CATEGORIES.map((cat) => {
    const n = parCategorie.get(cat.id)?.size ?? 0
    return {
      id: cat.id,
      libelle: cat.libelle,
      couleur: cat.couleur,
      personnes: n,
      part: renseignees > 0 ? Math.round((n / renseignees) * 100) : 0,
    }
  })
    .filter((c) => c.personnes > 0)
    .sort((a, b) => b.personnes - a.personnes || a.libelle.localeCompare(b.libelle, "fr"))

  const metiers: LigneMetier[] = [...parMetier.entries()]
    .map(([canonique, info]) => {
      const cat = CATEGORIES.find((c) => c.id === info.categorie)!
      return {
        canonique,
        categorie: info.categorie,
        libelleCategorie: cat.libelle,
        couleur: cat.couleur,
        personnes: info.ids.size,
        hommes: info.hommes.size,
        femmes: info.femmes.size,
      }
    })
    .sort((a, b) => b.personnes - a.personnes || a.canonique.localeCompare(b.canonique, "fr"))

  const gensPresentes = [...new Set(personnes.map((p) => p.generation))].sort((a, b) => a - b)
  const generations: ColonneGeneration[] = gensPresentes.map((gen) => {
    const duRang = fiches.filter((f) => f.personne.generation === gen)
    let rens = 0
    let nonRens = 0
    const comptes = new Map<IdCategorie, number>()
    for (const f of duRang) {
      if (f.mentions.length > 0) {
        rens += 1
        const catPrincipale = f.mentions[0].categorie
        comptes.set(catPrincipale, (comptes.get(catPrincipale) ?? 0) + 1)
      } else {
        nonRens += 1
      }
    }
    const segments = CATEGORIES.map((cat) => ({
      categorie: cat.id,
      libelle: cat.libelle,
      couleur: cat.couleur,
      compte: comptes.get(cat.id) ?? 0,
    })).filter((s) => s.compte > 0)
    return { generation: gen, renseignees: rens, nonRenseignees: nonRens, segments }
  })

  const genres: LigneGenre[] = (
    [
      { sexe: "femme" as Sexe, libelle: "Femmes" },
      { sexe: "homme" as Sexe, libelle: "Hommes" },
    ] as const
  ).map(({ sexe, libelle }) => {
    const sous = fiches.filter((f) => f.personne.sexe === sexe)
    const rens = sous.filter((f) => f.mentions.length > 0)
    const comptes = new Map<string, number>()
    for (const f of rens) {
      for (const m of f.mentions) comptes.set(m.canonique, (comptes.get(m.canonique) ?? 0) + 1)
    }
    const principaux = [...comptes.entries()]
      .map(([canonique, compte]) => ({ canonique, compte }))
      .sort((a, b) => b.compte - a.compte || a.canonique.localeCompare(b.canonique, "fr"))
      .slice(0, 5)
    return { sexe, libelle, renseignees: rens.length, total: sous.length, principaux }
  })

  const parLieu = new Map<string, FicheMetier[]>()
  for (const f of fiches) {
    if (!f.zone || f.mentions.length === 0) continue
    const liste = parLieu.get(f.zone) ?? []
    liste.push(f)
    parLieu.set(f.zone, liste)
  }

  const lieux: LigneLieu[] = [...parLieu.entries()]
    .map(([zone, liste]) => {
      const parCat = new Map<IdCategorie, number>()
      const parCanon = new Map<string, number>()
      for (const f of liste) {
        for (const m of f.mentions) {
          parCat.set(m.categorie, (parCat.get(m.categorie) ?? 0) + 1)
          parCanon.set(m.canonique, (parCanon.get(m.canonique) ?? 0) + 1)
        }
      }
      const topCat = [...parCat.entries()].sort((a, b) => b[1] - a[1])[0]
      const catInfo = topCat ? CATEGORIES.find((c) => c.id === topCat[0]) : undefined
      return {
        zone,
        renseignees: liste.length,
        dominante:
          topCat && catInfo
            ? { id: catInfo.id, libelle: catInfo.libelle, couleur: couleurDe(catInfo.id), compte: topCat[1] }
            : null,
        principaux: [...parCanon.entries()]
          .map(([canonique, compte]) => ({ canonique, compte }))
          .sort((a, b) => b.compte - a.compte || a.canonique.localeCompare(b.canonique, "fr"))
          .slice(0, 3),
      }
    })
    .sort((a, b) => b.renseignees - a.renseignees || a.zone.localeCompare(b.zone, "fr"))

  fiches.sort(
    (a, b) =>
      Number(b.mentions.length > 0) - Number(a.mentions.length > 0) ||
      a.personne.generation - b.personne.generation ||
      a.personne.ordre - b.personne.ordre,
  )

  return {
    totalArbre: nonVides.length,
    retenues: personnes.length,
    renseignees,
    sansProfession,
    couverture: personnes.length > 0 ? Math.round((renseignees / personnes.length) * 100) : 0,
    categoriesPresentes: categories.length,
    metiersDistincts: metiers.length,
    categories,
    metiers,
    generations,
    genres,
    lieux,
    fiches,
    generationsDisponibles,
    inconnus,
  }
}
