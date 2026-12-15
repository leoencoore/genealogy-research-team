export type Statut = "prouve" | "probable" | "inconnu" | "non-precise"

export type StatutLien = Statut | "non-prouve"

export type Sexe = "homme" | "femme"

export type Famille = "central" | "paternel" | "maternel"

export type NatureUnion = "mariage" | "union" | "separes" | "hors-mariage"

export type PrecisionDate = "jour" | "annee" | "vers" | "avant" | "apres" | (string & {})

export interface Evenement {
  date?: string
  lieu?: string
  precision?: PrecisionDate
  statut?: Statut
  detail?: string
}

export interface SourceStructuree {
  texte: string
  url?: string
  vue?: number
  image?: string
}

export type SourceEntree = string | SourceStructuree
export type Source = SourceEntree

export interface Personne {
  id: string
  prenoms: string
  nom: string
  sexe?: "homme" | "femme"
  generation: number
  ordre: number
  role: string
  roleCourt: string
  statut: Statut
  statutDetail: string
  vide?: boolean
  lienSang?: boolean
  naissance?: Evenement
  deces?: Evenement
  profession?: string
  repere?: string
  noteVie?: string
  datesInconnues?: boolean
  nomNaissance?: string
  notes: string[]
  sources: SourceEntree[]
  texte: string
}

export interface LienEnfant {
  id: string
  statut: StatutLien
  detail: string
}

export interface Union {
  id: string
  partenaires: string[]
  nature: NatureUnion
  statut: StatutLien
  detail: string
  date?: string
  dateDetail?: string
  dateStatut?: StatutLien
  lieu?: string
  divorce?: Evenement
  enfants: LienEnfant[]
}

export interface LienFratrie {
  id: string
  a: string
  b: string
  libelle: string
  statut: StatutLien
  detail: string
}

export interface Arbre {
  titre: string
  personnes: Personne[]
  unions: Union[]
  fratries: LienFratrie[]
}
