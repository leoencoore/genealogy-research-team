import assert from "node:assert/strict"
import test from "node:test"
import { mesuresPastille, regrouperPastilles } from "@/lib/carte/pastilles"

test("regrouperPastilles fusionne les communes proches à faible zoom et les sépare à fort zoom", () => {
  const points = [
    { id: "21:Dijon", libelle: "Dijon", x: 540, y: 420, compte: 4 },
    { id: "21:Beaune", libelle: "Beaune", x: 546, y: 428, compte: 3 },
    { id: "35:Fougères", libelle: "Fougères", x: 240, y: 310, compte: 5 },
  ]

  const dezoome = regrouperPastilles(points, 0.8, 26)
  assert.equal(dezoome.length, 2)
  assert.equal(dezoome.reduce((s, g) => s + g.compte, 0), 12)

  const zoome = regrouperPastilles(points, 6, 26)
  assert.equal(zoome.length, 3)

  const m = mesuresPastille(5, true)
  assert.ok(m.rayonPx > mesuresPastille(5, false).rayonPx)
})
