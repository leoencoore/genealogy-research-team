import { romain } from "@/lib/romain"
import type { NatureUnion, Personne, Sexe, Statut, StatutLien } from "@/lib/types"

const MOIS = [
  "janvier",
  "février",
  "mars",
  "avril",
  "mai",
  "juin",
  "juillet",
  "août",
  "septembre",
  "octobre",
  "novembre",
  "décembre",
]

export function anneeDe(date?: string): string | null {
  const match = date?.match(/\d{4}/)
  return match ? match[0] : null
}

/** « 02/01/1942 » devient « 2 janvier 1942 ». Une date dans un autre format reste telle quelle. */
export function dateClaire(date: string): string {
  const trouve = date.trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/)
  if (!trouve) return date
  const jour = Number(trouve[1])
  const mois = MOIS[Number(trouve[2]) - 1]
  if (!mois) return date
  return `${jour === 1 ? "1er" : jour} ${mois} ${trouve[3]}`
}

/** « le 2 janvier 1942 » ou « en 1912 ». */
export function quandClair(date: string): string {
  return /^\d{4}$/.test(date.trim()) ? `en ${date.trim()}` : `le ${dateClaire(date)}`
}

export function accord(mot: string, sexe?: Sexe): string {
  return sexe === "femme" ? `${mot}e` : mot
}

/** Ligne courte des cartes, en notation généalogique : « ° 1932 † 2010 ». */
export function ligneDates(personne: Personne): string {
  const naissance = anneeDe(personne.naissance?.date)
  const deces = anneeDe(personne.deces?.date)
  const decede = !deces && personne.deces?.precision === "décédé"
  if (naissance || deces) {
    return [
      naissance ? `° ${naissance}` : "",
      deces ? `† ${deces}` : decede ? "†" : "",
    ]
      .filter(Boolean)
      .join(" ")
  }
  if (personne.repere) return personne.repere
  if (personne.noteVie) return personne.noteVie
  if (personne.datesInconnues) return "dates inconnues"
  return ""
}

export function datesCourtes(personne: Personne): string {
  return ligneDates(personne) || "dates non précisées"
}

/** Premier prénom, pour les cartes vues de loin. */
export function prenomUsuel(personne: Personne): string {
  return personne.prenoms.split(/\s+/)[0] ?? ""
}

export function nomCourt(personne: Personne): string {
  if (personne.vide) {
    return personne.sexe === "femme" ? "Femme inconnue" : "Homme inconnu"
  }
  if (personne.nom && personne.prenoms) return `${personne.prenoms} ${personne.nom}`
  return personne.prenoms || personne.nom || "Sans nom"
}

export function nomComplet(personne: Personne): string {
  return nomCourt(personne)
}

export function libelleGeneration(generation: number): string {
  return `Génération ${romain(generation)}`
}

export function libelleStatut(statut: Statut | StatutLien): string {
  switch (statut) {
    case "prouve":
      return "Prouvé"
    case "probable":
      return "Probable"
    case "inconnu":
      return "Inconnu"
    case "non-prouve":
      return "Non prouvé"
    case "non-precise":
      return "Non précisé"
  }
}

export function explicationStatut(statut: Statut | StatutLien): string {
  switch (statut) {
    case "prouve":
      return "Un acte ou un document officiel le confirme."
    case "probable":
      return "Témoignage ou indice sérieux, sans acte qui le prouve encore."
    case "inconnu":
      return "On sait que cette personne a existé, mais pas qui elle est."
    case "non-prouve":
      return "Le document le dit, mais aucun acte ne le prouve encore."
    case "non-precise":
      return "Le document cite cette personne sans dire si c'est prouvé ou probable."
  }
}

export function libelleNature(nature: NatureUnion): string {
  switch (nature) {
    case "mariage":
      return "Mariage"
    case "hors-mariage":
      return "Hors mariage"
    case "separes":
      return "Mariés, puis divorcés"
    case "union":
      return "Union, mariage non indiqué"
  }
}
