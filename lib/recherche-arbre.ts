import { nomCourt } from "@/lib/afficher"
import { cleHomonyme } from "@/lib/homonymes"
import { famillesDe } from "@/lib/layout"
import { preparerRegistre } from "@/lib/sources-registre"
import type { Arbre, Famille, Personne, Statut } from "@/lib/types"

export interface FiltresArbre {
  statut?: Statut | ""
  archive?: "avec" | "sans" | ""
  famille?: Famille | ""
}

export function indexArbre(arbre: Arbre) {
  const familles = famillesDe(arbre)
  const index = new Map(
    arbre.personnes.map((personne) => [
      personne.id,
      {
        famille: familles.get(personne.id),
        archives: 0,
        image: false,
        unions: [] as string[],
      },
    ]),
  )
  for (const { source, personnes } of preparerRegistre(arbre)) {
    for (const { id } of personnes) {
      const repere = index.get(id)!
      repere.archives++
      if (source.image) repere.image = true
    }
  }
  for (const union of arbre.unions) {
    for (const id of union.partenaires) {
      const lieuxDates = [union.lieu, union.date, union.divorce?.lieu, union.divorce?.date]
      index.get(id)?.unions.push(lieuxDates.join(" "))
    }
  }
  return index
}

export function rechercherPersonnes(
  personnes: readonly Personne[],
  saisie: string,
  index: ReturnType<typeof indexArbre>,
  filtres: FiltresArbre = {},
): Personne[] {
  const mots = cleHomonyme(saisie, "").split(" ")
  return personnes
    .filter((personne) => {
      const repere = index.get(personne.id)
      if (filtres.statut && personne.statut !== filtres.statut) return false
      if (filtres.famille && repere?.famille !== filtres.famille) return false
      if (filtres.archive && Boolean(repere?.archives) !== (filtres.archive === "avec")) return false
      const cle = cleHomonyme(
        nomCourt(personne),
        [
          personne.nomNaissance,
          personne.profession,
          personne.naissance?.lieu,
          personne.naissance?.date,
          personne.deces?.lieu,
          personne.deces?.date,
          personne.repere,
          ...(repere?.unions ?? []),
        ].join(" "),
      )
      return mots.every((mot) => cle.includes(mot))
    })
    .sort((a, b) => a.generation - b.generation || a.ordre - b.ordre)
}
