import assert from "node:assert/strict"
import test from "node:test"
import { idsHomonymes, nomDistingue, titreFiche } from "@/lib/homonymes"
import type { Personne } from "@/lib/types"

const ficheBase: Omit<Personne, "id" | "prenoms" | "nom" | "generation" | "ordre"> = {
  sexe: "homme",
  role: "Ancêtre",
  roleCourt: "Ancêtre",
  texte: "",
  statut: "prouve",
  statutDetail: "",
  sources: [],
  notes: [],
}

test("idsHomonymes détecte deux ancêtres portant le même prénom et patronyme et les distingue par année", () => {
  const pere: Personne = {
    ...ficheBase,
    id: "jean-moreau-1840",
    prenoms: "Jean",
    nom: "MOREAU",
    generation: 5,
    ordre: 1,
    naissance: { date: "12/04/1840", lieu: "Fougères (Ille-et-Vilaine)" },
  }
  const fils: Personne = {
    ...ficheBase,
    id: "jean-moreau-1869",
    prenoms: "Jean",
    nom: "MOREAU",
    generation: 4,
    ordre: 1,
    naissance: { date: "vers 1869", lieu: "Fougères (Ille-et-Vilaine)" },
  }
  const unique: Personne = {
    ...ficheBase,
    id: "henri-moreau-1898",
    prenoms: "Henri",
    nom: "MOREAU",
    generation: 3,
    ordre: 1,
    naissance: { date: "1898" },
  }

  const homonymes = idsHomonymes([pere, fils, unique])
  assert.equal(homonymes.has("jean-moreau-1840"), true)
  assert.equal(homonymes.has("jean-moreau-1869"), true)
  assert.equal(homonymes.has("henri-moreau-1898"), false)

  assert.equal(nomDistingue(pere, homonymes), "Jean MOREAU (1840)")
  assert.equal(nomDistingue(fils, homonymes), "Jean MOREAU (v. 1869)")
  assert.equal(titreFiche(unique, homonymes), "MOREAU")
})
