import type { Arbre, Personne, Union } from "@/lib/types"

/**
 * Placement horizontal par blocs.
 *
 * Chaque ascendant de la personne de génération 1 forme un bloc : ses propres
 * ascendants au-dessus, ses frères et sœurs, ses autres unions et leurs
 * descendants autour de lui. Un bloc garde, pour chaque génération, l'étendue
 * qu'il occupe (cartes et rails). Deux blocs voisins sont rapprochés jusqu'à se
 * toucher sur la génération la plus serrée, sans jamais se chevaucher. Les
 * liens restent donc chacun dans leur bloc et ne se croisent pas, et la largeur
 * suit les ancêtres réellement présents.
 */

export interface Ecarts {
  carte: number
  conjoints: number
  fratrie: number
  bloc: number
}

type Cote = "gauche" | "droite" | "centre"

interface Trait {
  rang: number
  g: number
  d: number
}

interface Bloc {
  x: Map<string, number>
  traits: Trait[]
}

interface Partiel {
  haut: Bloc
  base: Bloc
  lo: number
  hi: number
  origine: number | null
  enfants: string[]
  tete: number
  personne: string
}

interface Etendue {
  g: number
  d: number
}

interface Index {
  parId: Map<string, Personne>
  unionsDe: Map<string, Union[]>
  unionParente: Map<string, Union>
  fratrie: Map<string, string[]>
}

function indexer(arbre: Arbre): Index {
  const parId = new Map(arbre.personnes.map((personne) => [personne.id, personne]))
  const unionsDe = new Map<string, Union[]>()
  const unionParente = new Map<string, Union>()
  for (const union of arbre.unions) {
    for (const id of union.partenaires) unionsDe.set(id, [...(unionsDe.get(id) ?? []), union])
    if (!union.partenaires.some((id) => parId.has(id))) continue
    for (const enfant of union.enfants) {
      if (!unionParente.has(enfant.id)) unionParente.set(enfant.id, union)
    }
  }
  const fratrie = new Map<string, string[]>()
  for (const lien of arbre.fratries) {
    fratrie.set(lien.a, [...(fratrie.get(lien.a) ?? []), lien.b])
    fratrie.set(lien.b, [...(fratrie.get(lien.b) ?? []), lien.a])
  }
  return { parId, unionsDe, unionParente, fratrie }
}

function annee(personne: Personne | undefined): number | null {
  const match = personne?.naissance?.date?.match(/\d{4}/)
  return match ? Number(match[0]) : null
}

function moyenne(valeurs: number[]): number {
  return valeurs.reduce((somme, valeur) => somme + valeur, 0) / valeurs.length
}

function bloc(): Bloc {
  return { x: new Map(), traits: [] }
}

function poser(cible: Bloc, source: Bloc, dx: number) {
  for (const [id, x] of source.x) cible.x.set(id, x + dx)
  for (const trait of source.traits) {
    cible.traits.push({ rang: trait.rang, g: trait.g + dx, d: trait.d + dx })
  }
}

function miroir(source: Bloc): Bloc {
  const sortie = bloc()
  for (const [id, x] of source.x) sortie.x.set(id, -x)
  sortie.traits = source.traits.map((trait) => ({ rang: trait.rang, g: -trait.d, d: -trait.g }))
  return sortie
}

const PASSES = 16
const ATTRAIT = 0.6

export function placerHorizontalement(
  arbre: Arbre,
  ecarts: Ecarts,
  largeurDe: (id: string) => number = () => ecarts.carte,
): Map<string, number> {
  const idx = indexer(arbre)
  const demi = (id: string) => largeurDe(id) / 2
  const racine = arbre.personnes.find((personne) => personne.generation === 1)
  if (!racine) throw new Error("Personne de génération 1 introuvable")

  const rang = (id: string) => idx.parId.get(id)!.generation
  const existe = (id: string) => idx.parId.has(id)

  const lignee = new Set<string>()
  const pile = [racine.id]
  while (pile.length) {
    const id = pile.pop()!
    if (lignee.has(id)) continue
    lignee.add(id)
    for (const union of arbre.unions) {
      if (!union.enfants.some((enfant) => enfant.id === id)) continue
      for (const parent of union.partenaires) if (existe(parent)) pile.push(parent)
    }
  }

  let place = new Set<string>()
  let attraits = new Map<string, number>()
  const libre = (id: string) => existe(id) && !place.has(id) && !lignee.has(id)

  const contour = (source: Bloc): Map<number, Etendue> => {
    const etendues = new Map<number, Etendue>()
    const etendre = (r: number, g: number, d: number) => {
      const courante = etendues.get(r)
      if (!courante) etendues.set(r, { g, d })
      else {
        courante.g = Math.min(courante.g, g)
        courante.d = Math.max(courante.d, d)
      }
    }
    for (const [id, x] of source.x) etendre(rang(id), x - demi(id), x + demi(id))
    for (const trait of source.traits) etendre(trait.rang, trait.g, trait.d)
    return etendues
  }

  const decalage = (gauche: Bloc, droite: Bloc, ecart: (r: number) => number): number | null => {
    const cg = contour(gauche)
    const cd = contour(droite)
    let max: number | null = null
    for (const [r, eg] of cg) {
      const ed = cd.get(r)
      if (!ed) continue
      const valeur = eg.d - ed.g + ecart(r)
      if (max == null || valeur > max) max = valeur
    }
    return max
  }

  const ecartBloc = () => ecarts.bloc
  const ecartFratrie = (tete: number) => (r: number) => (r === tete ? ecarts.fratrie : ecarts.bloc)

  const empiler = (unites: Bloc[], ecart: (r: number) => number): Bloc => {
    const pile = bloc()
    unites.forEach((unite, index) => {
      poser(pile, unite, index === 0 ? 0 : (decalage(pile, unite, ecart) ?? 0))
    })
    return pile
  }

  const chrono = (inverse: boolean) => (a: string, b: string) => {
    const pa = idx.parId.get(a)
    const pb = idx.parId.get(b)
    const aa = annee(pa)
    const ab = annee(pb)
    const ordre =
      aa != null && ab != null && aa !== ab ? aa - ab : (pa?.ordre ?? 0) - (pb?.ordre ?? 0)
    return inverse ? -ordre : ordre
  }

  const descendant = (s: string, colonne: boolean, exclue: Union | null, inverse: boolean): Bloc => {
    const sortie = bloc()
    const pas = largeurDe(s) + ecarts.conjoints
    sortie.x.set(s, 0)
    const retenues: { union: Union; conjoint: string | null; enfants: string[]; origine: number }[] = []
    for (const union of idx.unionsDe.get(s) ?? []) {
      if (union === exclue) continue
      const autres = union.partenaires.filter((id) => id !== s && existe(id))
      if (autres.length > 1) continue
      const conjoint = autres[0] ?? null
      if (conjoint && !libre(conjoint)) continue
      const enfants = union.enfants.map((enfant) => enfant.id).filter(libre)
      retenues.push({ union, conjoint, enfants, origine: 0 })
    }
    retenues.sort((a, b) => b.enfants.length - a.enfants.length)
    let exterieur = 0
    let interieurPris = false
    retenues.forEach((retenue, index) => {
      if (!retenue.conjoint) return
      place.add(retenue.conjoint)
      let x: number
      if (!colonne && index === 1 && !interieurPris) {
        x = pas
        interieurPris = true
      } else {
        exterieur += 1
        x = -pas * exterieur
      }
      sortie.x.set(retenue.conjoint, x)
      retenue.origine = x / 2
    })
    for (const retenue of retenues) {
      retenue.enfants = retenue.enfants.filter((id) => !place.has(id)).sort(chrono(inverse))
      for (const id of retenue.enfants) place.add(id)
    }

    const groupes = retenues
      .filter((retenue) => retenue.enfants.length)
      .map((retenue) => {
        const tete = rang(retenue.enfants[0])
        const contenu = empiler(
          retenue.enfants.map((id) => descendant(id, false, null, inverse)),
          ecartFratrie(tete),
        )
        const centres = retenue.enfants.map((id) => contenu.x.get(id)!)
        return {
          retenue,
          contenu,
          tete,
          position: retenue.origine - moyenne(centres),
        }
      })
      .sort((a, b) => a.retenue.origine - b.retenue.origine)

    const ligne = (groupe: (typeof groupes)[number]) => contour(groupe.contenu).get(groupe.tete)!
    const avecRail = (groupe: (typeof groupes)[number]) => {
      const placeBloc = bloc()
      poser(placeBloc, groupe.contenu, groupe.position)
      const xs = groupe.retenue.enfants.map((id) => placeBloc.x.get(id)!)
      placeBloc.traits.push({
        rang: groupe.tete,
        g: Math.min(groupe.retenue.origine, ...xs),
        d: Math.max(groupe.retenue.origine, ...xs),
      })
      return placeBloc
    }

    for (let i = 1; i < groupes.length; i += 1) {
      const precedent = avecRail(groupes[i - 1])
      const requis = decalage(precedent, groupes[i].contenu, ecartBloc)
      if (requis != null) groupes[i].position = Math.max(groupes[i].position, requis)
    }
    for (let i = groupes.length - 1; i >= 0; i -= 1) {
      const groupe = groupes[i]
      let plafond = Infinity
      if (i < groupes.length - 1) {
        const suivant = groupes[i + 1]
        plafond = suivant.retenue.origine - ecarts.bloc - ligne(groupe).d
        const requis = decalage(groupe.contenu, avecRail(suivant), ecartBloc)
        if (requis != null) plafond = Math.min(plafond, requis)
      } else if (colonne) {
        plafond = -ecarts.bloc - ligne(groupe).d
      }
      groupe.position = Math.min(groupe.position, plafond)
    }
    for (const groupe of groupes) poser(sortie, avecRail(groupe), 0)
    return sortie
  }

  const germains = (p: string, union: Union | undefined, inverse: boolean): string[] => {
    const ids = new Set<string>()
    for (const enfant of union?.enfants ?? []) if (enfant.id !== p) ids.add(enfant.id)
    for (const id of idx.fratrie.get(p) ?? []) ids.add(id)
    const liste = [...ids].filter(libre)
    const lies = new Set<string>([p])
    for (let change = true; change; ) {
      change = false
      for (const id of liste) {
        if (lies.has(id)) continue
        if ((idx.fratrie.get(id) ?? []).some((autre) => lies.has(autre))) {
          lies.add(id)
          change = true
        }
      }
    }
    const rangGermain = (id: string) => {
      const sienne = idx.unionParente.get(id)
      if (sienne && sienne !== union) return 3
      if (sienne) return lies.has(id) ? 1 : 2
      return 0
    }
    return liste.sort((a, b) => rangGermain(b) - rangGermain(a) || chrono(inverse)(a, b))
  }

  const fixer = (partiel: Partiel, c: number, cible: Bloc, dx: number) => {
    poser(cible, partiel.haut, dx)
    poser(cible, partiel.base, dx + c)
    if (partiel.origine == null || !partiel.enfants.length) return
    const origine = partiel.origine + dx
    const xs = partiel.enfants.map((id) => partiel.base.x.get(id)! + dx + c)
    cible.traits.push({ rang: partiel.tete, g: Math.min(origine, ...xs), d: Math.max(origine, ...xs) })
  }

  const borner = (valeur: number, min: number, max: number) =>
    min > max ? min : Math.min(Math.max(valeur, min), max)

  const ascendant = (p: string, cote: Cote, interne: Union | null): Partiel => {
    place.add(p)
    const union = idx.unionParente.get(p)
    const parents = union ? couple(union.partenaires).filter((id) => existe(id) && !place.has(id)) : []
    for (const id of parents) place.add(id)
    let pere: Partiel | null = null
    let mere: Partiel | null = null
    if (parents.length >= 2) {
      pere = ascendant(parents[0], "droite", union!)
      mere = ascendant(parents[1], "gauche", union!)
    } else if (parents.length === 1 && cote === "gauche") {
      mere = ascendant(parents[0], "gauche", union!)
    } else if (parents.length === 1) {
      pere = ascendant(parents[0], "droite", union!)
    }

    const inverse = cote === "gauche"
    const freres = germains(p, union, inverse)
    for (const id of freres) place.add(id)
    const unites = freres.map((id) => descendant(id, false, null, inverse))
    unites.push(descendant(p, true, interne, inverse))
    const tete = rang(p)
    const empile = empiler(unites, ecartFratrie(tete))
    const base = inverse ? miroir(empile) : empile
    const enfants = (union?.enfants ?? []).map((enfant) => enfant.id).filter((id) => base.x.has(id))
    if (!pere && !mere) {
      return { haut: bloc(), base, lo: 0, hi: 0, origine: null, enfants: [], tete, personne: p }
    }

    const gauche = bloc()
    const droite = bloc()
    let origine: number
    if (pere && mere) {
      const fx = pere.base.x.get(pere.personne)!
      const mx = mere.base.x.get(mere.personne)!
      const kLR = decalage(pere.haut, mere.haut, ecartBloc) ?? -Infinity
      const kFR = decalage(pere.base, mere.haut, ecartBloc) ?? -Infinity
      const kLM = decalage(pere.haut, mere.base, ecartBloc) ?? -Infinity
      const pasCouple =
        (largeurDe(pere.personne) + largeurDe(mere.personne)) / 2 + ecarts.conjoints
      const kFM = Math.max(decalage(pere.base, mere.base, ecartBloc) ?? -Infinity, fx + pasCouple - mx)
      const r = Math.max(kLR, kFR + pere.lo, kLM - mere.hi, kFM + pere.lo - mere.hi)
      const ecart = kFM - r
      const origines = [pere.origine, mere.origine == null ? null : mere.origine + r].filter(
        (valeur): valeur is number => valeur != null,
      )
      const visee =
        (origines.length ? moyenne(origines) : fx + (r + ecart + mx - fx) / 2) + (attraits.get(p) ?? 0)
      const fVoulu = (2 * visee - fx - r - ecart - mx) / 2
      const mLo = Math.max(mere.lo, kLM - r)
      const fLo = Math.max(pere.lo, mLo - ecart)
      const fHi = Math.min(pere.hi, r - kFR, mere.hi - ecart)
      const f = borner(fVoulu, fLo, fHi)
      const m = Math.min(Math.max(mLo, f + ecart), Math.max(mere.hi, mLo))
      fixer(pere, f, gauche, 0)
      fixer(mere, m, droite, r)
      origine = (f + fx + r + m + mx) / 2
    } else if (pere) {
      const px = pere.base.x.get(pere.personne)!
      const f = borner((pere.origine ?? px) + (attraits.get(p) ?? 0) - px, pere.lo, pere.hi)
      fixer(pere, f, gauche, 0)
      origine = f + px
    } else {
      const px = mere!.base.x.get(mere!.personne)!
      const m = borner((mere!.origine ?? px) + (attraits.get(p) ?? 0) - px, mere!.lo, mere!.hi)
      fixer(mere!, m, droite, 0)
      origine = m + px
    }

    const lo = gauche.x.size ? (decalage(gauche, base, ecartBloc) ?? -Infinity) : -Infinity
    const kDroite = droite.x.size ? decalage(base, droite, ecartBloc) : null
    const hi = kDroite == null ? Infinity : -kDroite
    const haut = bloc()
    poser(haut, gauche, 0)
    poser(haut, droite, 0)
    haut.traits.push({ rang: tete, g: origine, d: origine })
    return { haut, base, lo, hi: Math.max(lo, hi), origine, enfants, tete, personne: p }
  }

  const couple = (ids: string[]): string[] => {
    if (ids.length !== 2) return ids
    const [a, b] = ids
    if (idx.parId.get(a)?.sexe === "femme" && idx.parId.get(b)?.sexe === "homme") return [b, a]
    return ids
  }

  const passe = (): Map<string, number> => {
    place = new Set<string>()
    const sommet = ascendant(racine.id, "centre", null)
    const final = bloc()
    const centres = sommet.enfants.map((id) => sommet.base.x.get(id)!)
    const voulu =
      sommet.origine == null || !centres.length ? 0 : sommet.origine - moyenne(centres)
    fixer(sommet, borner(voulu, sommet.lo, sommet.hi), final, 0)
    return final.x
  }

  const origineDe = (x: Map<string, number>, id: string): number | null => {
    const union = idx.unionParente.get(id)
    const xs = (union?.partenaires ?? []).filter((parent) => x.has(parent)).map((parent) => x.get(parent)!)
    return xs.length ? moyenne(xs) : null
  }

  let resultat = passe()
  for (let tour = 0; tour < PASSES; tour += 1) {
    const suivants = new Map<string, number>()
    for (const p of lignee) {
      const parents = idx.unionParente.get(p)?.partenaires.filter((id) => resultat.has(id)) ?? []
      if (!parents.length || !resultat.has(p)) continue
      const origines = parents
        .map((id) => origineDe(resultat, id))
        .filter((valeur): valeur is number => valeur != null)
      const milieu = origines.length ? moyenne(origines) : moyenne(parents.map((id) => resultat.get(id)!))
      suivants.set(p, ATTRAIT * (resultat.get(p)! - milieu))
    }
    attraits = suivants
    resultat = passe()
  }

  const restants = arbre.personnes
    .filter((personne) => !resultat.has(personne.id))
    .sort((a, b) => a.generation - b.generation || a.ordre - b.ordre)
  for (const personne of restants) {
    let droiteRang = -Infinity
    for (const [id, x] of resultat) {
      if (rang(id) === personne.generation) droiteRang = Math.max(droiteRang, x + demi(id))
    }
    resultat.set(
      personne.id,
      Number.isFinite(droiteRang) ? droiteRang + ecarts.bloc + demi(personne.id) : demi(personne.id),
    )
  }
  return resultat
}
