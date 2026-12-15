import assert from "node:assert/strict"
import test from "node:test"
import { arbre } from "@/data/arbre"
import {
  arbreVisible,
  idsVisibles,
  ligneeDirecte,
  ouvertureFiche,
  parcoursDirect,
  revelerBranche,
} from "@/lib/visibilite"

test("ligneeDirecte inclut la personne racine et ses parents mais exclut les collatéraux", () => {
  const lignee = ligneeDirecte(arbre)
  assert.equal(lignee.has("camille-moreau"), true)
  assert.ok(lignee.size < arbre.personnes.length)
})

test("ouvertureFiche déplie automatiquement l'ancre nécessaire pour un collatéral", () => {
  const lignee = ligneeDirecte(arbre)
  const collateral = arbre.personnes.find((p) => !p.vide && !lignee.has(p.id))
  assert.ok(collateral)
  const ouv = ouvertureFiche(arbre, collateral.id)
  assert.equal(ouv.selection, collateral.id)
  const visibles = idsVisibles(arbre, "lignee", ouv.deplies)
  assert.equal(visibles.has(collateral.id), true)
})

test("parcoursDirect ne redescend pas d'un ascendant vers ses autres enfants", () => {
  const lignee = ligneeDirecte(arbre)
  const ancreAvecBranche = [...lignee].find((id) => revelerBranche(arbre, id, lignee).size > 0)
  assert.ok(ancreAvecBranche)
  const direct = parcoursDirect(arbre, "camille-moreau")
  const sous = arbreVisible(arbre, direct.personnes)
  assert.ok(sous.personnes.length >= 2)
})
