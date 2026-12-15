import assert from "node:assert/strict"
import test from "node:test"
import { arbre } from "@/data/arbre"
import { analyserProfession, calculerStatistiques, lireFiltres } from "@/lib/professions/analyser"

test("analyserProfession segmente les carrières multiples et les rattache aux catégories", () => {
  const res = analyserProfession("Menuisier puis cabaretier (1912)")
  assert.equal(res.inconnus.length, 0)
  assert.equal(res.mentions.length, 2)
  assert.equal(res.mentions[0]?.categorie, "artisanat")
  assert.equal(res.mentions[1]?.categorie, "commerce")
})

test("calculerStatistiques et lireFiltres filtrent par périmètre, sexe et génération", () => {
  const filtres = lireFiltres({ perimetre: "lignee", sexe: "femme", gen: "3" })
  assert.equal(filtres.perimetre, "lignee")
  assert.equal(filtres.sexe, "femme")
  assert.equal(filtres.generation, 3)

  const stats = calculerStatistiques(arbre, filtres)
  for (const f of stats.fiches) {
    assert.equal(f.personne.sexe, "femme")
    assert.equal(f.personne.generation, 3)
  }
})
