import { comptes } from "@/lib/donnees/comptes"
import { empreinteArbre } from "@/lib/donnees/empreinte"
import type { EntreeJournal } from "@/lib/donnees/modele"
import { arbre } from "@/data/arbre"

const c = comptes(arbre)
const empreinte = empreinteArbre(arbre)

/**
 * Entrées fictives de journal utilisées en mode fichier local (sans DATABASE_URL)
 * pour illustrer la page /dernieres-modifications.
 */
export const journalExemple: EntreeJournal[] = [
  {
    id: 3,
    quand: "2026-12-08T19:45:00.000Z",
    parQui: "agent-coordinateur",
    quoi: "ajout du baptême paroissial de 1786 à Fougères et du mariage de l'an XIII après accord",
    details: {
      avant: {
        ...c,
        personnes: c.personnes - 2,
        unions: c.unions - 1,
        liens: c.liens - 1,
        sources: c.sources - 2,
      },
      apres: c,
      empreinteAvant: "0000000000000000000000000000000000000000000000000000000000000002",
      empreinteApres: empreinte,
      personnes: {
        ajoutees: ["Henri MOREAU (henri-moreau-1786)", "Julienne ROUSSEAU (julienne-rousseau)"],
        modifiees: ["Mathurin MOREAU (mathurin-moreau-1834)"],
        supprimees: [],
      },
      unions: {
        ajoutees: ["u-henri1786-julienne"],
        modifiees: [],
        supprimees: [],
      },
      fratries: {
        ajoutees: [],
        modifiees: [],
        supprimees: [],
      },
    },
  },
  {
    id: 2,
    quand: "2026-11-24T17:10:00.000Z",
    parQui: "agent-coordinateur",
    quoi: "intégration des actes toscans de Fiesole et Florence (Portale Antenati) après vérification",
    details: {
      avant: {
        ...c,
        personnes: c.personnes - 5,
        unions: c.unions - 2,
        liens: c.liens - 3,
        sources: c.sources - 4,
      },
      apres: {
        ...c,
        personnes: c.personnes - 2,
        unions: c.unions - 1,
        liens: c.liens - 1,
        sources: c.sources - 2,
      },
      empreinteAvant: "0000000000000000000000000000000000000000000000000000000000000001",
      empreinteApres: "0000000000000000000000000000000000000000000000000000000000000002",
      personnes: {
        ajoutees: [
          "Lorenzo VALENTI (lorenzo-valenti)",
          "Chiara CONTINI (chiara-contini)",
          "Lorenzo VALENTI (lorenzo-valenti-1900)",
        ],
        modifiees: ["Giuseppe VALENTI (giuseppe-valenti)", "Rosa BELLINI (rosa-bellini)"],
        supprimees: [],
      },
      unions: {
        ajoutees: ["u-lorenzo-chiara"],
        modifiees: ["u-giuseppe-rosa"],
        supprimees: [],
      },
      fratries: {
        ajoutees: [],
        modifiees: [],
        supprimees: [],
      },
      notePriveeModifiee: true,
    },
  },
  {
    id: 1,
    quand: "2026-10-12T14:20:00.000Z",
    parQui: "migration",
    quoi: "création initiale de l'arbre fictif de démonstration",
    details: null,
  },
]
