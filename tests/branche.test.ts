import assert from "node:assert/strict"
import test from "node:test"
import { arbre } from "@/data/arbre"
import { filtrerBranche } from "@/lib/branche"

test("filtrerBranche sépare strictement les ascendants paternels et maternels", () => {
  const paternel = filtrerBranche(arbre, "paternel")
  const maternel = filtrerBranche(arbre, "maternel")

  const idsPaternel = new Set(paternel.personnes.map((p) => p.id))
  const idsMaternel = new Set(maternel.personnes.map((p) => p.id))

  assert.equal(idsPaternel.has("camille-moreau"), true)
  assert.equal(idsMaternel.has("camille-moreau"), true)

  const unionRacine = arbre.unions.find((u) => u.enfants.some((e) => e.id === "camille-moreau"))
  assert.ok(unionRacine)
  const parentsRacine = new Set(unionRacine.partenaires)

  // Les générations >= 3 ne doivent pas se mélanger entre les deux branches
  const ancetresPat = paternel.personnes.filter((p) => p.generation >= 3 && !parentsRacine.has(p.id))
  const ancetresMat = maternel.personnes.filter((p) => p.generation >= 3 && !parentsRacine.has(p.id))
  assert.ok(ancetresPat.length > 0)
  assert.ok(ancetresMat.length > 0)

  for (const p of ancetresPat) {
    assert.equal(idsMaternel.has(p.id), false, `${p.id} ne doit pas apparaître côté maternel`)
  }
  for (const p of ancetresMat) {
    assert.equal(idsPaternel.has(p.id), false, `${p.id} ne doit pas apparaître côté paternel`)
  }
})
