import { nomCourt } from "@/lib/afficher"
import type { Personne } from "@/lib/types"

const ANNEE = /\d{4}/
const TIRETS = /[\u2010\u2011\u2012\u2013\u2014\u2212-]/g
const APOSTROPHES = /['\u2019\u2018\u02BC\u00B4`]/g

export function mentionNaissance(date?: string): string | null {
  const brut = date?.trim()
  if (!brut) return null
  const annee = brut.match(ANNEE)?.[0]
  if (!annee) return null
  return dateApproximative(brut) ? `(v. ${annee})` : `(${annee})`
}

export function cleHomonyme(prenoms: string, nom: string): string {
  return `${prenoms} ${nom}`
    .replace(/Œ/g, "oe")
    .replace(/œ/g, "oe")
    .replace(/Æ/g, "ae")
    .replace(/æ/g, "ae")
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(APOSTROPHES, "")
    .replace(TIRETS, " ")
    .replace(/\s+/g, " ")
    .trim()
}

export function idsHomonymes(personnes: readonly Personne[]): Set<string> {
  const groupes = new Map<string, string[]>()
  for (const personne of personnes) {
    if (personne.vide) continue
    const cle = cleHomonyme(personne.prenoms, personne.nom)
    if (!cle) continue
    const liste = groupes.get(cle)
    if (liste) liste.push(personne.id)
    else groupes.set(cle, [personne.id])
  }
  const ids = new Set<string>()
  for (const liste of groupes.values()) {
    if (liste.length < 2) continue
    for (const id of liste) ids.add(id)
  }
  return ids
}

export function nomDistingue(personne: Personne, homonymes: ReadonlySet<string>): string {
  return ajouterAnnee(nomCourt(personne), personne, homonymes)
}

export function titreFiche(personne: Personne, homonymes: ReadonlySet<string>): string {
  const base = personne.vide
    ? personne.sexe === "femme"
      ? "Femme inconnue"
      : "Homme inconnu"
    : personne.nom || personne.prenoms
  return ajouterAnnee(base, personne, homonymes)
}

function ajouterAnnee(base: string, personne: Personne, homonymes: ReadonlySet<string>): string {
  if (!base || !homonymes.has(personne.id)) return base
  const mention = mentionNaissance(personne.naissance?.date)
  return mention ? `${base} ${mention}` : base
}

function dateApproximative(date: string): boolean {
  const texte = date
    .replace(/œ/g, "oe")
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
  if (/\bvers\b/.test(texte) || /\benviron\b/.test(texte) || /\bcirca\b/.test(texte)) return true
  return /(?:^|[\s(])(?:v|c|ca)\.\s*\d/.test(texte)
}
