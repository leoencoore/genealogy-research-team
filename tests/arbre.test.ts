import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { join } from "node:path"
import test from "node:test"
import { arbre } from "@/data/arbre"
import { COMMUNES_CARTE } from "@/lib/carte/communes"
import { CADRE_CARTE } from "@/lib/carte/geometrie"
import { projeter } from "@/lib/carte/projection"
import { validerArbre } from "@/lib/donnees/valider"
import { departementDe } from "@/lib/lieux"
import { calculerStatistiques } from "@/lib/professions/analyser"

test("data/arbre.ts passe intégralement la validation structurelle", () => {
  const valide = validerArbre(arbre)
  assert.ok(valide.personnes.length >= 40)
  assert.ok(valide.unions.length >= 15)
  assert.equal(valide.personnes[0]?.id, "camille-moreau")
})

test("data/arbre.ts ne contient aucun tiret cadratin ou demi-cadratin", () => {
  const source = readFileSync(join(process.cwd(), "data", "arbre.ts"), "utf8")
  assert.equal(/[\u2013\u2014]/.test(source), false)
})

test("tous les lieux français de l'arbre d'exemple sont rattachés à un département", () => {
  for (const p of arbre.personnes) {
    for (const lieu of [p.naissance?.lieu, p.deces?.lieu]) {
      if (!lieu) continue
      if (/italie|florence|fiesole|sienne|martinique/i.test(lieu)) continue
      assert.ok(departementDe(lieu), `Département non résolu pour : ${lieu}`)
    }
  }
})

test("toutes les professions de data/arbre.ts sont reconnues par le dictionnaire", () => {
  const stats = calculerStatistiques(arbre)
  assert.deepEqual(stats.inconnus, [])
  assert.ok(stats.renseignees >= 25)
})

test("les communes géolocalisées tombent à l'intérieur du cadre projeté", () => {
  assert.ok(COMMUNES_CARTE.length >= 10)
  for (const c of COMMUNES_CARTE) {
    const pt = projeter(c.longitude, c.latitude)
    assert.ok(pt !== null, `Projection nulle pour ${c.nom}`)
    assert.ok(
      pt.x >= CADRE_CARTE.x && pt.x <= CADRE_CARTE.x + CADRE_CARTE.w,
      `Abscisse hors cadre pour ${c.nom} (${pt.x})`,
    )
    assert.ok(
      pt.y >= CADRE_CARTE.y && pt.y <= CADRE_CARTE.y + CADRE_CARTE.h,
      `Ordonnée hors cadre pour ${c.nom} (${pt.y})`,
    )
  }
})
