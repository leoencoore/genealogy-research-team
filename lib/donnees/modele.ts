import type { PrecisionDate, Statut, StatutLien } from "@/lib/types"

export const COLONNES_ARBRE = ["id", "titre"] as const

export const COLONNES_PERSONNE = [
  "id",
  "prenoms",
  "nom",
  "sexe",
  "generation",
  "ordre",
  "role",
  "role_court",
  "statut",
  "statut_detail",
  "vide",
  "lien_sang",
  "naissance_present",
  "naissance_date",
  "naissance_lieu",
  "naissance_precision",
  "naissance_statut",
  "naissance_detail",
  "deces_present",
  "deces_date",
  "deces_lieu",
  "deces_precision",
  "deces_statut",
  "deces_detail",
  "profession",
  "repere",
  "note_vie",
  "dates_inconnues",
  "nom_naissance",
  "texte",
] as const

export const COLONNES_NOTE = ["personne_id", "position", "texte"] as const

export const COLONNES_SOURCE = [
  "personne_id",
  "position",
  "forme",
  "texte",
  "url",
  "vue",
  "image",
] as const

export const COLONNES_UNION = [
  "id",
  "position",
  "nature",
  "statut",
  "detail",
  "date",
  "date_detail",
  "date_statut",
  "lieu",
  "divorce_present",
  "divorce_date",
  "divorce_lieu",
  "divorce_precision",
  "divorce_statut",
  "divorce_detail",
] as const

export const COLONNES_PARTENAIRE = ["union_id", "position", "personne_id"] as const

export const COLONNES_ENFANT = [
  "union_id",
  "position",
  "personne_id",
  "statut",
  "detail",
] as const

export const COLONNES_FRATRIE = [
  "id",
  "position",
  "a",
  "b",
  "libelle",
  "statut",
  "detail",
] as const

export const COLONNES_JOURNAL = ["quand", "par_qui", "quoi", "details"] as const

export interface LigneArbre {
  id: number
  titre: string
}

export interface LignePersonne {
  id: string
  prenoms: string
  nom: string
  sexe: "homme" | "femme" | null
  generation: number
  ordre: number
  role: string
  role_court: string
  statut: Statut
  statut_detail: string
  vide: boolean | null
  lien_sang: boolean | null
  naissance_present: boolean
  naissance_date: string | null
  naissance_lieu: string | null
  naissance_precision: PrecisionDate | null
  naissance_statut: Statut | null
  naissance_detail: string | null
  deces_present: boolean
  deces_date: string | null
  deces_lieu: string | null
  deces_precision: PrecisionDate | null
  deces_statut: Statut | null
  deces_detail: string | null
  profession: string | null
  repere: string | null
  note_vie: string | null
  dates_inconnues: boolean | null
  nom_naissance: string | null
  texte: string
}

export interface LigneNote {
  personne_id: string
  position: number
  texte: string
}

export interface LigneSource {
  personne_id: string
  position: number
  forme: "chaine" | "objet"
  texte: string
  url: string | null
  vue: number | null
  image: string | null
}

export interface LigneUnion {
  id: string
  position: number
  nature: "mariage" | "union" | "separes" | "hors-mariage"
  statut: StatutLien
  detail: string
  date: string | null
  date_detail: string | null
  date_statut: StatutLien | null
  lieu: string | null
  divorce_present: boolean
  divorce_date: string | null
  divorce_lieu: string | null
  divorce_precision: PrecisionDate | null
  divorce_statut: Statut | null
  divorce_detail: string | null
}

export interface LignePartenaire {
  union_id: string
  position: number
  personne_id: string
}

export interface LigneEnfant {
  union_id: string
  position: number
  personne_id: string
  statut: StatutLien
  detail: string
}

export interface LigneFratrie {
  id: string
  position: number
  a: string
  b: string
  libelle: string
  statut: StatutLien
  detail: string
}

export interface LignesArbre {
  arbre: LigneArbre
  personnes: LignePersonne[]
  notes: LigneNote[]
  sources: LigneSource[]
  unions: LigneUnion[]
  partenaires: LignePartenaire[]
  enfants: LigneEnfant[]
  fratries: LigneFratrie[]
}

export interface Comptes {
  personnes: number
  unions: number
  liens: number
  fratries: number
  sources: number
  sourcesChaine: number
  sourcesObjet: number
  notes: number
}

export interface DetailsModification {
  avant: Comptes
  apres: Comptes
  empreinteAvant: string | null
  empreinteApres: string
  personnes: { ajoutees: string[]; modifiees: string[]; supprimees: string[] }
  unions: { ajoutees: string[]; modifiees: string[]; supprimees: string[] }
  fratries: { ajoutees: string[]; modifiees: string[]; supprimees: string[] }
  notePriveeModifiee?: boolean
}

export interface EntreeJournal {
  id: number
  quand: string
  parQui: string
  quoi: string
  details: DetailsModification | null
}

export interface ClientSql {
  query(sql: string, params?: readonly unknown[]): Promise<{ rows: Record<string, unknown>[] }>
}
