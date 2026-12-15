import assert from "node:assert/strict"
import test from "node:test"
import { arbre } from "@/data/arbre"
import { calculerDisposition } from "@/lib/layout"
import { arbreVisible, idsVisibles, ligneeDirecte } from "@/lib/visibilite"
import { cartesQuiSeChevauchent, croisementsFiliation } from "./segments"

test("zéro chevauchement de cartes et zéro croisement de filiation en mode lignée directe", () => {
  const sous = arbreVisible(arbre, idsVisibles(arbre, "lignee", []))
  const dispo = calculerDisposition(sous)
  assert.deepEqual(cartesQuiSeChevauchent(dispo), [])
  assert.deepEqual(croisementsFiliation(dispo), [])
})

test("zéro chevauchement de cartes et zéro croisement de filiation en mode arbre complet", () => {
  const sous = arbreVisible(arbre, idsVisibles(arbre, "complet", []))
  const dispo = calculerDisposition(sous)
  assert.deepEqual(cartesQuiSeChevauchent(dispo), [])
  assert.deepEqual(croisementsFiliation(dispo), [])
})

test("chaque dépliement individuel depuis la lignée directe reste sans collision ni croisement", () => {
  const lignee = ligneeDirecte(arbre)
  for (const ancre of lignee) {
    const sous = arbreVisible(arbre, idsVisibles(arbre, "lignee", [ancre]))
    const dispo = calculerDisposition(sous)
    assert.deepEqual(cartesQuiSeChevauchent(dispo), [], `Collision après dépliement de ${ancre}`)
    assert.deepEqual(croisementsFiliation(dispo), [], `Croisement après dépliement de ${ancre}`)
  }
})
