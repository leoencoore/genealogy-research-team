import assert from "node:assert/strict"
import test from "node:test"
import { arbre } from "@/data/arbre"
import { composerFiche, estHorsArchive, texteAffiche } from "@/lib/fiche"
import { departementsConnus } from "@/lib/lieux"

test("composerFiche produit une fiche lisible pour chaque personne non vide de l'arbre", () => {
  const connus = departementsConnus(arbre)
  for (const p of arbre.personnes) {
    if (p.vide) continue
    const fiche = composerFiche(arbre, p, connus)
    assert.ok(fiche.rubriques.includes("naissance"))
    assert.ok(fiche.rubriques.includes("sources"))
  }
})

test("estHorsArchive et texteAffiche filtrent les témoignages et mentions internes de suivi", () => {
  assert.equal(estHorsArchive("Témoignage oral familial recueilli en 2018"), true)
  assert.equal(estHorsArchive("Acte de naissance n° 14, Archives d'Ille-et-Vilaine"), false)
  assert.equal(
    texteAffiche("Menuisier à Fougères, ajouté avec l'accord du propriétaire le 12/03/2026"),
    "Menuisier à Fougères",
  )
})
