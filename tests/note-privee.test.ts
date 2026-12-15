import assert from "node:assert/strict"
import test from "node:test"
import { arbre } from "@/data/arbre"
import { preparerLot, SQL_LIRE_NOTES_PRIVEES } from "@/lib/donnees/note-privee"
import { appliquerLot, lireArbre } from "@/lib/donnees/sql"
import { creerBaseMemoire } from "./memoire-sql"

test("preparerLot extrait notePrivee hors de l'arbre public et la stocke dans personne_notes_privees", async () => {
  const db = await creerBaseMemoire()
  try {
    const brut = structuredClone(arbre) as unknown as {
      titre: string
      personnes: Array<Record<string, unknown>>
      unions: unknown[]
      fratries: unknown[]
    }
    brut.personnes[0].notePrivee = "Repère confidentiel réservé au propriétaire."

    const { arbre: propre, notesPrivees } = preparerLot(brut)
    assert.equal("notePrivee" in (propre.personnes[0] as unknown as Record<string, unknown>), false)
    assert.equal(
      notesPrivees.get("camille-moreau"),
      "Repère confidentiel réservé au propriétaire.",
    )

    const res = await appliquerLot(db.client, {
      arbre: propre,
      notesPrivees,
      parQui: "agent-coordinateur",
      quoi: "enregistrement d'une note privée",
    })
    assert.equal(res.details.notePriveeModifiee, true)

    const relu = await lireArbre(db.client)
    assert.ok(relu)
    assert.equal("notePrivee" in (relu.personnes[0] as unknown as Record<string, unknown>), false)

    const { rows } = await db.client.query(SQL_LIRE_NOTES_PRIVEES)
    assert.equal(rows.length, 1)
    assert.equal(rows[0]?.personne_id, "camille-moreau")
    assert.equal(rows[0]?.note_privee, "Repère confidentiel réservé au propriétaire.")
  } finally {
    await db.fermer()
  }
})
