import assert from "node:assert/strict"
import test from "node:test"
import { arbre } from "@/data/arbre"
import { suiteSelection } from "@/lib/carte/interaction"
import { detailZone, palier, preparerCarte } from "@/lib/carte/preparer"

test("preparerCarte classe les événements en France, en Italie et en outre-mer", () => {
  const donnees = preparerCarte(arbre, {
    perimetre: "toutes",
    types: new Set(["naissance", "mariage", "deces"]),
    generation: null,
  })
  assert.ok(donnees.communes.length >= 8)
  assert.ok(donnees.communes.some((c) => c.pays === "france"))
  assert.ok(donnees.communes.some((c) => c.pays === "italie"))
  assert.ok(donnees.horsCarte.length >= 1)

  const zoneBretagne = detailZone("35", "Ille-et-Vilaine", donnees.occurrences)
  assert.ok(zoneBretagne.personnesIds.length >= 1)
})

test("palier et suiteSelection gèrent les niveaux de zoom et le basculement de sélection", () => {
  assert.equal(palier(1), "regions")
  assert.equal(palier(1.8), "departements")
  assert.equal(palier(3.2), "communes")

  const s1 = suiteSelection({ type: "aucune" }, { type: "zone", code: "35" })
  assert.deepEqual(s1, { type: "zone", code: "35" })
  const s2 = suiteSelection(s1, { type: "zone", code: "35" })
  assert.deepEqual(s2, { type: "aucune" })
})
