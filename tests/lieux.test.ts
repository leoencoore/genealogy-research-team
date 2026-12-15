import assert from "node:assert/strict"
import test from "node:test"
import { archivesDe, departementDe, lieuClair, lieuCourt } from "@/lib/lieux"

test("departementDe résout les formats numériques, parenthésés et parisiens", () => {
  assert.equal(departementDe("Fougères (Ille-et-Vilaine)"), "35")
  assert.equal(departementDe("Beaune (21)"), "21")
  assert.equal(departementDe("Paris 5e"), "75")
})

test("archivesDe et lieuClair restituent les intitulés archivistiques propres", () => {
  assert.equal(archivesDe("35"), "Archives d'Ille-et-Vilaine")
  assert.equal(archivesDe("75"), "Archives de Paris")
  assert.ok(lieuClair("Beaune (21)")?.includes("Côte-d'Or"))
  assert.equal(lieuCourt("Beaune (21)"), "Beaune")
})
