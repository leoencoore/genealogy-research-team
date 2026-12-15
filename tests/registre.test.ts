import assert from "node:assert/strict"
import test from "node:test"
import { arbre } from "@/data/arbre"
import { bilanSources, filtrerRegistre } from "@/lib/sources-registre"

test("bilanSources agrège les citations, les images privées et les couvertures par génération", () => {
  const bilan = bilanSources(arbre)
  assert.ok(bilan.citations.length >= 20)
  assert.ok(bilan.images >= 4)
  assert.ok(bilan.couverture.length >= 5)

  const avecImages = filtrerRegistre(bilan.citations, {
    recherche: "",
    type: "",
    depot: "",
    image: true,
    lien: false,
    generation: "",
  })
  assert.equal(avecImages.length, bilan.images)
})
