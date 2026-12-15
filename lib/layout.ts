import type {
  Arbre,
  Famille,
  NatureUnion,
  Personne,
  StatutLien,
} from "@/lib/types"
import { placerHorizontalement } from "@/lib/placement"

export const CARD_W = 220
export const CARD_H = 118
const GAP = 16
const GAP_SPOUSE = 52
const GAP_BLOC = 40
const ROW_H = 228
const TOP = 56
const PAD_LEFT = 92
const PAD_RIGHT = 48
const PAD_BOTTOM = 56
export const ENTRE_RANGS = ROW_H - CARD_H

export interface ReglageDisposition {
  largeur: (generation: number) => number
  hauteur: (generation: number) => number
  ecarts: { carte: number; conjoints: number; fratrie: number; bloc: number }
  entreRangs: number
}

export const REGLAGE_STATIQUE: ReglageDisposition = {
  largeur: () => CARD_W,
  hauteur: () => CARD_H,
  ecarts: { carte: CARD_W, conjoints: GAP_SPOUSE, fratrie: GAP, bloc: GAP_BLOC },
  entreRangs: ENTRE_RANGS,
}

export interface CartePlacee {
  id: string
  x: number
  y: number
  largeur: number
  hauteur: number
  famille: Famille
}

export interface GenerationPlacee {
  generation: number
  y: number
  hauteur: number
  romain: string
}

export function centreCarte(carte: Pick<CartePlacee, "x" | "y" | "largeur" | "hauteur">) {
  return { x: carte.x + carte.largeur / 2, y: carte.y + carte.hauteur / 2 }
}

export function etendueCartes(cartes: readonly CartePlacee[]): { largeur: number; hauteur: number } {
  let maxX = 0
  let maxY = 0
  for (const carte of cartes) {
    maxX = Math.max(maxX, carte.x + carte.largeur)
    maxY = Math.max(maxY, carte.y + carte.hauteur)
  }
  return { largeur: maxX + PAD_RIGHT, hauteur: maxY + PAD_BOTTOM }
}

export interface EnfantTrace {
  id: string
  x: number
  y: number
  statut: StatutLien
}

export interface UnionTrace {
  id: string
  statut: StatutLien
  nature: NatureUnion
  famille: Famille | "mixte"
  label: string
  conjoint: {
    x1: number
    y1: number
    x2: number
    y2: number
    detourY?: number
  } | null
  symbole: { x: number; y: number } | null
  origineX: number
  origineY: number
  railY: number | null
  enfants: EnfantTrace[]
}

export interface FratrieTrace {
  id: string
  ids: string[]
  x1: number
  x2: number
  y: number
  statut: StatutLien
}

export interface Disposition {
  largeur: number
  hauteur: number
  cartes: CartePlacee[]
  generations: GenerationPlacee[]
  unions: UnionTrace[]
  fratries: FratrieTrace[]
  familles: Map<string, Famille>
}

const ROMAINS: Record<number, string> = {
  1: "I",
  2: "II",
  3: "III",
  4: "IV",
  5: "V",
  6: "VI",
  7: "VII",
  8: "VIII",
}

function indexPersonnes(arbre: Arbre): Map<string, Personne> {
  return new Map(arbre.personnes.map((p) => [p.id, p]))
}

export function famillesDe(arbre: Arbre): Map<string, Famille> {
  const racine = arbre.personnes.find((p) => p.generation === 1)
  if (!racine) throw new Error("Personne de génération 1 introuvable")
  const parents = parentsDe(arbre, racine.id)
  const pere = parents.find((id) => indexPersonnes(arbre).get(id)?.sexe === "homme")
  const mere = parents.find((id) => indexPersonnes(arbre).get(id)?.sexe === "femme")
  if (!pere || !mere) throw new Error("Les deux parents de la personne racine sont requis pour placer les côtés")

  const familles = new Map<string, Famille>()
  familles.set(racine.id, "central")

  const visiter = (depart: string, cote: Famille) => {
    const vus = new Set<string>()
    const pile = [depart]
    while (pile.length) {
      const id = pile.pop()
      if (!id || vus.has(id) || id === racine.id) continue
      vus.add(id)
      familles.set(id, cote)
      for (const voisin of voisins(arbre, id)) {
        if (voisin === racine.id) continue
        if (
          (id === pere && voisin === mere) ||
          (id === mere && voisin === pere)
        ) {
          continue
        }
        pile.push(voisin)
      }
    }
  }

  visiter(pere, "paternel")
  visiter(mere, "maternel")
  return familles
}

function parentsDe(arbre: Arbre, id: string): string[] {
  const ids = new Set<string>()
  for (const union of arbre.unions) {
    if (union.enfants.some((enfant) => enfant.id === id)) {
      for (const parent of union.partenaires) ids.add(parent)
    }
  }
  const liste = [...ids]
  const parId = indexPersonnes(arbre)
  if (liste.length === 2) {
    const [a, b] = liste
    const sa = parId.get(a)?.sexe
    const sb = parId.get(b)?.sexe
    if (sa === "femme" && sb === "homme") return [b, a]
  }
  return liste
}

function enfantsDe(arbre: Arbre, id: string): string[] {
  const ids: string[] = []
  for (const union of arbre.unions) {
    if (!union.partenaires.includes(id)) continue
    for (const enfant of union.enfants) ids.push(enfant.id)
  }
  return ids
}

function conjointsDe(arbre: Arbre, id: string): string[] {
  const ids: string[] = []
  for (const union of arbre.unions) {
    if (!union.partenaires.includes(id)) continue
    for (const autre of union.partenaires) {
      if (autre !== id) ids.push(autre)
    }
  }
  return ids
}

function fratrieDe(arbre: Arbre, id: string): string[] {
  const ids: string[] = []
  for (const lien of arbre.fratries) {
    if (lien.a === id) ids.push(lien.b)
    if (lien.b === id) ids.push(lien.a)
  }
  return ids
}

function voisins(arbre: Arbre, id: string): string[] {
  return [
    ...parentsDe(arbre, id),
    ...enfantsDe(arbre, id),
    ...conjointsDe(arbre, id),
    ...fratrieDe(arbre, id),
  ]
}

function poserCentres(arbre: Arbre, reglage: ReglageDisposition): Map<string, number> {
  const generation = new Map(arbre.personnes.map((personne) => [personne.id, personne.generation]))
  return placerHorizontalement(arbre, reglage.ecarts, (id) => reglage.largeur(generation.get(id) ?? 1))
}

function rangerY(plafond: number, reglage: ReglageDisposition): Map<number, number> {
  const y = new Map<number, number>()
  let curseur = TOP
  for (let generation = plafond; generation >= 1; generation -= 1) {
    y.set(generation, curseur)
    curseur += reglage.hauteur(generation) + reglage.entreRangs
  }
  return y
}

function etagerRails(unions: UnionTrace[]): UnionTrace[] {
  const groupes = new Map<number, UnionTrace[]>()
  for (const union of unions) {
    if (union.railY == null) continue
    const liste = groupes.get(union.railY) ?? []
    liste.push(union)
    groupes.set(union.railY, liste)
  }
  for (const liste of groupes.values()) {
    const tries = liste.slice().sort((a, b) => a.origineX - b.origineX)
    const voies: { droite: number; voie: number }[] = []
    for (const union of tries) {
      const xs = [union.origineX, ...union.enfants.map((enfant) => enfant.x)]
      const gauche = Math.min(...xs)
      const droite = Math.max(...xs)
      let voie = 0
      while (
        voies.some(
          (occupe) =>
            occupe.voie === voie && gauche < occupe.droite + 12,
        )
      ) {
        voie += 1
      }
      voies.push({ droite, voie })
      if (union.railY != null) union.railY += voie * 16
    }
  }
  return unions
}

function labelUnion(union: {
  nature: NatureUnion
  date?: string
  dateStatut?: StatutLien
  divorce?: { date?: string }
}): string {
  const annees = union.date?.match(/\d{4}/g) ?? []
  if (annees.length > 1) return annees.join(" ou ")
  const annee = annees[0]
  const anneeDivorce = union.divorce?.date?.match(/\d{4}/)?.[0]
  const marque = union.dateStatut && union.dateStatut !== "prouve" ? " ?" : ""
  if (annee && anneeDivorce) return `${annee}${marque}-${anneeDivorce}`
  if (annee && union.dateStatut === "probable") return `${annee} ?`
  if (annee) return annee
  if (anneeDivorce) return `div. ${anneeDivorce}`
  if (union.nature === "separes") return "divorce"
  return ""
}

function plafondGeneration(arbre: Arbre): number {
  return arbre.personnes.reduce((max, personne) => Math.max(max, personne.generation), 1)
}

export function calculerDisposition(arbre: Arbre, reglage: ReglageDisposition = REGLAGE_STATIQUE): Disposition {
  const familles = famillesDe(arbre)
  const centres = poserCentres(arbre, reglage)

  const plafond = plafondGeneration(arbre)
  const yRangs = rangerY(plafond, reglage)
  const positions = new Map<string, { x: number; y: number; largeur: number; hauteur: number }>()
  for (const personne of arbre.personnes) {
    const centre = centres.get(personne.id)
    if (centre == null) throw new Error(`Position manquante pour ${personne.id}`)
    const largeur = reglage.largeur(personne.generation)
    const hauteur = reglage.hauteur(personne.generation)
    const y = yRangs.get(personne.generation)
    if (y == null) throw new Error(`Rangée manquante pour ${personne.id}`)
    positions.set(personne.id, { x: centre - largeur / 2, y, largeur, hauteur })
  }

  let minX = Infinity
  let maxX = -Infinity
  for (const position of positions.values()) {
    minX = Math.min(minX, position.x)
    maxX = Math.max(maxX, position.x + position.largeur)
  }
  const decalage = PAD_LEFT - minX
  for (const position of positions.values()) position.x += decalage
  maxX += decalage

  const cartes: CartePlacee[] = arbre.personnes.map((personne) => {
    const position = positions.get(personne.id)
    if (!position) throw new Error(`Position manquante pour ${personne.id}`)
    return {
      id: personne.id,
      x: position.x,
      y: position.y,
      largeur: position.largeur,
      hauteur: position.hauteur,
      famille: familles.get(personne.id) ?? "central",
    }
  })

  const liens = relier(arbre, cartes)
  const unions = liens.unions
  const fratries = liens.fratries

  const generations: GenerationPlacee[] = []
  for (let generation = plafond; generation >= 1; generation -= 1) {
    const y = yRangs.get(generation)
    if (y == null) continue
    generations.push({
      generation,
      y,
      hauteur: reglage.hauteur(generation),
      romain: ROMAINS[generation] ?? String(generation),
    })
  }

  return {
    largeur: maxX + PAD_RIGHT,
    hauteur: (yRangs.get(1) ?? TOP) + reglage.hauteur(1) + PAD_BOTTOM,
    cartes,
    generations,
    unions,
    fratries,
    familles,
  }
}

export function relier(arbre: Arbre, cartes: CartePlacee[]): { unions: UnionTrace[]; fratries: FratrieTrace[] } {
  const carteDe = new Map(cartes.map((carte) => [carte.id, carte]))
  const detours = new Map<string, number>()
  const unionsBrutes: UnionTrace[] = arbre.unions.flatMap((union) => {
    const cartesPartenaires = union.partenaires.map((id) => carteDe.get(id)).filter((carte) => carte != null)
    if (!cartesPartenaires.length) return []
    const y = cartesPartenaires[0].y
    const hauteur = cartesPartenaires[0].hauteur
    let conjoint: UnionTrace["conjoint"] = null
    let symbole: UnionTrace["symbole"] = null
    let origineX = centreCarte(cartesPartenaires[0]).x
    const origineY = y + hauteur
    if (cartesPartenaires.length === 2) {
      const [gauche, droite] = cartesPartenaires
        .slice()
        .sort((a, b) => a.x - b.x)
      const quelquunEntre = cartes.some(
        (carte) =>
          carte.y === y &&
          carte.id !== gauche.id &&
          carte.id !== droite.id &&
          carte.x > gauche.x &&
          carte.x < droite.x,
      )
      if (quelquunEntre) {
        const etage = Math.max(detours.get(gauche.id) ?? 0, detours.get(droite.id) ?? 0)
        detours.set(gauche.id, etage + 1)
        detours.set(droite.id, etage + 1)
        const detourY = y - 32 - etage * 10
        const decale = Math.min(gauche.largeur, droite.largeur) / 4 + etage * 12
        conjoint = {
          x1: gauche.x + gauche.largeur / 2 + decale,
          y1: y,
          x2: droite.x + droite.largeur / 2 - decale,
          y2: y,
          detourY,
        }
        origineX = (conjoint.x1 + conjoint.x2) / 2
        symbole = { x: origineX, y: detourY }
      } else {
        conjoint = {
          x1: gauche.x + gauche.largeur,
          y1: y + gauche.hauteur / 2,
          x2: droite.x,
          y2: y + droite.hauteur / 2,
        }
        origineX = (conjoint.x1 + conjoint.x2) / 2
        symbole = { x: origineX, y: (conjoint.y1 + conjoint.y2) / 2 }
      }
    }
    const enfants = union.enfants.flatMap((enfant) => {
      const carte = carteDe.get(enfant.id)
      if (!carte) return []
      return [{
        id: enfant.id,
        x: carte.x + carte.largeur / 2,
        y: carte.y,
        statut: enfant.statut,
      }]
    })
    const cotes = new Set(cartesPartenaires.map((carte) => carte.famille))
    const famille: Famille | "mixte" =
      cotes.size > 1 ? "mixte" : ([...cotes][0] ?? "central")
    return [{
      id: union.id,
      statut: union.statut,
      nature: union.nature,
      famille,
      label: labelUnion(union),
      conjoint,
      symbole,
      origineX,
      origineY,
      railY: enfants.length ? y + hauteur + 42 : null,
      enfants,
    }]
  })

  const unions = etagerRails(unionsBrutes)
  const fratries: FratrieTrace[] = []
  const generationDe = new Map(arbre.personnes.map((personne) => [personne.id, personne.generation]))
  const parGeneration = new Map<number, CartePlacee[]>()
  for (const carte of cartes) {
    const generation = generationDe.get(carte.id)
    if (generation == null) continue
    const liste = parGeneration.get(generation) ?? []
    liste.push(carte)
    parGeneration.set(generation, liste)
  }
  for (const [generation, ligne] of parGeneration) {
    const tries = ligne.slice().sort((a, b) => a.x - b.x)
    const parent = new Map(tries.map((carte) => [carte.id, carte.id]))
    const trouver = (x: string) => {
      let racine = x
      while (parent.get(racine) !== racine) racine = parent.get(racine)!
      return racine
    }
    const unir = (a: string, b: string) => {
      if (!parent.has(a) || !parent.has(b)) return
      const ra = trouver(a)
      const rb = trouver(b)
      if (ra !== rb) parent.set(ra, rb)
    }
    for (const lien of arbre.fratries) unir(lien.a, lien.b)
    const groupes = new Map<string, string[]>()
    const lies = new Set<string>()
    for (const lien of arbre.fratries) {
      if (!parent.has(lien.a) || !parent.has(lien.b)) continue
      lies.add(lien.a)
      lies.add(lien.b)
    }
    for (const id of lies) {
      const racine = trouver(id)
      const groupe = groupes.get(racine) ?? []
      groupe.push(id)
      groupes.set(racine, groupe)
    }
    for (const [racine, ids] of groupes) {
      const membres = ids
        .map((id) => carteDe.get(id))
        .filter((carte) => carte != null)
        .sort((a, b) => a.x - b.x)
      if (membres.length < 2) continue
      const statuts = arbre.fratries
        .filter((lien) => ids.includes(lien.a) && ids.includes(lien.b))
        .map((lien) => lien.statut)
      const statut = statuts.includes("non-precise")
        ? "non-precise"
        : statuts.includes("probable")
          ? "probable"
          : statuts.includes("non-prouve")
            ? "non-prouve"
            : "prouve"
      fratries.push({
        id: `fratrie-${generation}-${racine}`,
        ids,
        x1: membres[0].x + membres[0].largeur / 2,
        x2: membres[membres.length - 1].x + membres[membres.length - 1].largeur / 2,
        y: membres[0].y - 14,
        statut,
      })
    }
  }
  return { unions, fratries }
}
