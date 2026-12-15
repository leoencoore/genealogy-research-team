import type { Arbre } from "@/lib/types"

export type ModeVue = "lignee" | "complet"

/** Les deux parcours sont indépendants : ne jamais redescendre d'un parent vers la fratrie. */
export function parcoursDirect(arbre: Arbre, id: string) {
  const personnes = new Set([id])
  const unions = new Set<string>()
  for (const ascendant of [true, false]) {
    const vus = new Set<string>()
    const pile = [id]
    while (pile.length) {
      const courant = pile.pop()!
      if (vus.has(courant)) continue
      vus.add(courant)
      personnes.add(courant)
      for (const union of arbre.unions) {
        if (ascendant) {
          if (!union.enfants.some((enfant) => enfant.id === courant)) continue
          pile.push(...union.partenaires)
        } else {
          if (!union.partenaires.includes(courant) || !union.enfants.length) continue
          pile.push(...union.enfants.map((enfant) => enfant.id))
        }
        unions.add(union.id)
      }
    }
  }
  return { personnes, unions }
}

function parentsDe(arbre: Arbre, id: string): string[] {
  const ids = new Set<string>()
  for (const union of arbre.unions) {
    if (union.enfants.some((enfant) => enfant.id === id)) {
      for (const parent of union.partenaires) ids.add(parent)
    }
  }
  return [...ids]
}

function enfantsDe(arbre: Arbre, id: string): string[] {
  const ids: string[] = []
  for (const union of arbre.unions) {
    if (!union.partenaires.includes(id)) continue
    for (const enfant of union.enfants) {
      if (!ids.includes(enfant.id)) ids.push(enfant.id)
    }
  }
  return ids
}

function conjointsDe(arbre: Arbre, id: string): string[] {
  const ids: string[] = []
  for (const union of arbre.unions) {
    if (!union.partenaires.includes(id)) continue
    for (const autre of union.partenaires) {
      if (autre !== id && !ids.includes(autre)) ids.push(autre)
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

function germainsDe(arbre: Arbre, id: string): string[] {
  const ids = new Set<string>(fratrieDe(arbre, id))
  const parents = new Set(parentsDe(arbre, id))
  if (parents.size) {
    for (const personne of arbre.personnes) {
      if (personne.id === id) continue
      if (parentsDe(arbre, personne.id).some((parent) => parents.has(parent))) {
        ids.add(personne.id)
      }
    }
  }
  return [...ids]
}

export function ligneeDirecte(arbre: Arbre): Set<string> {
  const racine = arbre.personnes.find((personne) => personne.generation === 1)
  if (!racine) throw new Error("Personne de génération 1 introuvable")
  const ids = new Set<string>()
  const pile = [racine.id]
  while (pile.length) {
    const id = pile.pop()
    if (!id || ids.has(id)) continue
    ids.add(id)
    for (const parent of parentsDe(arbre, id)) pile.push(parent)
  }
  return ids
}

export function revelerBranche(
  arbre: Arbre,
  ancre: string,
  lignee: Set<string> = ligneeDirecte(arbre),
): Set<string> {
  const ajout = new Set<string>()
  const file: string[] = []
  const pousser = (id: string | undefined) => {
    if (!id || id === ancre || lignee.has(id) || ajout.has(id)) return
    ajout.add(id)
    file.push(id)
  }

  for (const id of germainsDe(arbre, ancre)) {
    pousser(id)
    for (const parent of parentsDe(arbre, id)) pousser(parent)
  }
  for (const id of conjointsDe(arbre, ancre)) pousser(id)
  for (const id of enfantsDe(arbre, ancre)) {
    pousser(id)
    for (const parent of parentsDe(arbre, id)) pousser(parent)
  }

  while (file.length) {
    const id = file.pop()
    if (!id) continue
    for (const conjoint of conjointsDe(arbre, id)) pousser(conjoint)
    for (const enfant of enfantsDe(arbre, id)) {
      pousser(enfant)
      for (const parent of parentsDe(arbre, enfant)) pousser(parent)
    }
  }

  return ajout
}

export function ancrePourVoir(
  arbre: Arbre,
  cible: string,
  lignee: Set<string> = ligneeDirecte(arbre),
): string | null {
  if (lignee.has(cible)) return null
  const parId = new Map(arbre.personnes.map((personne) => [personne.id, personne]))
  const generationCible = parId.get(cible)?.generation ?? 0
  let meilleur: { id: string; taille: number; distance: number; ordre: number } | null = null
  for (const id of lignee) {
    const branche = revelerBranche(arbre, id, lignee)
    if (!branche.has(cible)) continue
    const personne = parId.get(id)
    if (!personne) continue
    const candidat = {
      id,
      taille: branche.size,
      distance: Math.abs(personne.generation - generationCible),
      ordre: personne.ordre,
    }
    if (
      !meilleur ||
      candidat.taille < meilleur.taille ||
      (candidat.taille === meilleur.taille && candidat.distance < meilleur.distance) ||
      (candidat.taille === meilleur.taille &&
        candidat.distance === meilleur.distance &&
        candidat.ordre < meilleur.ordre)
    ) {
      meilleur = candidat
    }
  }
  return meilleur?.id ?? null
}

export function idsVisibles(
  arbre: Arbre,
  mode: ModeVue,
  deplies: readonly string[],
): Set<string> {
  if (mode === "complet") return new Set(arbre.personnes.map((personne) => personne.id))
  const lignee = ligneeDirecte(arbre)
  const ids = new Set(lignee)
  for (const ancre of deplies) {
    ids.add(ancre)
    for (const id of revelerBranche(arbre, ancre, lignee)) ids.add(id)
  }
  return ids
}

export function arbreVisible(arbre: Arbre, visibles: ReadonlySet<string>): Arbre {
  const personnes = arbre.personnes.filter((personne) => visibles.has(personne.id))
  const unions = arbre.unions.flatMap((union) => {
    const partenaires = union.partenaires.filter((id) => visibles.has(id))
    const enfants = union.enfants.filter((enfant) => visibles.has(enfant.id))
    if (!partenaires.length) return []
    const partenairesAuComplet = partenaires.length === union.partenaires.length
    if (!enfants.length && !partenairesAuComplet) return []
    return [{ ...union, partenaires, enfants }]
  })
  const fratries = arbre.fratries.filter(
    (lien) => visibles.has(lien.a) && visibles.has(lien.b),
  )
  return { titre: arbre.titre, personnes, unions, fratries }
}

export function personneDemandee(arbre: Arbre, id: string | null | undefined): string | null {
  if (!id) return null
  return arbre.personnes.some((personne) => personne.id === id) ? id : null
}

export function ouvertureFiche(
  arbre: Arbre,
  id: string | null | undefined,
): { selection: string | null; deplies: string[] } {
  const demande = personneDemandee(arbre, id)
  if (!demande) return { selection: null, deplies: [] }
  try {
    const ancre = ancrePourVoir(arbre, demande)
    return { selection: demande, deplies: ancre ? [ancre] : [] }
  } catch {
    return { selection: demande, deplies: [] }
  }
}
