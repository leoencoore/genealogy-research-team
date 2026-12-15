import type { Arbre, NatureUnion, StatutLien } from "@/lib/types"

export interface LienParent {
  id: string
  statut: StatutLien
  detail: string
}

export interface LienUnion {
  id: string
  partenaireId: string | null
  nature: NatureUnion
  statut: StatutLien
  detail: string
  date?: string
  dateDetail?: string
  dateStatut?: StatutLien
  lieu?: string
  divorce?: { date?: string; lieu?: string; detail?: string }
}

export interface LienEnfant {
  id: string
  statut: StatutLien
  detail: string
}

export interface LienFratrie {
  id: string
  libelle: string
  statut: StatutLien
  detail: string
}

export interface LienDemi {
  id: string
  libelle: string
}

export interface FicheLiens {
  parents: LienParent[]
  unions: LienUnion[]
  enfants: LienEnfant[]
  fratrie: LienFratrie[]
  demi: LienDemi[]
}

function libelleSelonSexe(arbre: Arbre, id: string, defaut: string): string {
  const personne = arbre.personnes.find((item) => item.id === id)
  if (personne?.sexe === "femme") return "sœur"
  if (personne?.sexe === "homme") return "frère"
  return defaut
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

export function liensDe(arbre: Arbre, id: string): FicheLiens {
  const parents: LienParent[] = []
  for (const union of arbre.unions) {
    const enfant = union.enfants.find((item) => item.id === id)
    if (!enfant) continue
    for (const parent of union.partenaires) {
      parents.push({ id: parent, statut: enfant.statut, detail: enfant.detail })
    }
  }

  const unions: LienUnion[] = []
  for (const union of arbre.unions) {
    if (!union.partenaires.includes(id)) continue
    const autre = union.partenaires.find((partenaire) => partenaire !== id) ?? null
    unions.push({
      id: union.id,
      partenaireId: autre,
      nature: union.nature,
      statut: union.statut,
      detail: union.detail,
      date: union.date,
      dateDetail: union.dateDetail,
      dateStatut: union.dateStatut,
      lieu: union.lieu,
      divorce: union.divorce,
    })
  }

  const enfants: LienEnfant[] = []
  for (const union of arbre.unions) {
    if (!union.partenaires.includes(id)) continue
    for (const enfant of union.enfants) {
      if (!enfants.some((item) => item.id === enfant.id)) {
        enfants.push({ id: enfant.id, statut: enfant.statut, detail: enfant.detail })
      }
    }
  }

  const fratrie: LienFratrie[] = arbre.fratries
    .filter((lien) => lien.a === id || lien.b === id)
    .map((lien) => {
      const autreId = lien.a === id ? lien.b : lien.a
      return {
        id: autreId,
        libelle: libelleSelonSexe(arbre, autreId, lien.libelle),
        statut: lien.statut,
        detail: lien.detail,
      }
    })

  const mesParents = new Set(parentsDe(arbre, id))
  const demi: LienDemi[] = []
  if (mesParents.size) {
    for (const personne of arbre.personnes) {
      if (personne.id === id) continue
      const siens = parentsDe(arbre, personne.id)
      const communs = siens.filter((parent) => mesParents.has(parent))
      if (communs.length !== 1) continue
      if (siens.length > 1 && mesParents.size > 1 && communs.length === siens.length) continue
      const libelle = personne.sexe === "femme" ? "demi-sœur" : "demi-frère"
      demi.push({ id: personne.id, libelle })
    }
  }

  return { parents, unions, enfants, fratrie, demi }
}
