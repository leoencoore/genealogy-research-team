import assert from "node:assert/strict"
import test from "node:test"
import { arbre } from "@/data/arbre"
import { ErreurDonnees } from "@/lib/donnees/erreurs"
import { appliquerLot, lireArbre, lireJournal, lotMigration } from "@/lib/donnees/sql"
import { creerBaseMemoire } from "./memoire-sql"

test("appliquerLot enregistre l'arbre de façon transactionnelle, trace le journal et protège contre les suppressions", async () => {
  const db = await creerBaseMemoire()
  try {
    const resMigration = await appliquerLot(db.client, lotMigration(arbre))
    assert.equal(resMigration.simule, false)
    assert.equal(resMigration.comptesApres.personnes, arbre.personnes.length)

    const relu = await lireArbre(db.client)
    assert.ok(relu)
    assert.equal(relu.personnes.length, arbre.personnes.length)

    const journal = await lireJournal(db.client)
    assert.equal(journal.length, 1)
    assert.equal(journal[0]?.parQui, "migration")

    // Tentative de suppression d'une fiche sans --autoriser-suppressions -> refus et rollback
    const cibleSuppression = arbre.personnes[arbre.personnes.length - 1]!.id
    const arbreTronque = {
      ...arbre,
      personnes: arbre.personnes.filter((p) => p.id !== cibleSuppression),
      unions: arbre.unions
        .map((u) => ({
          ...u,
          partenaires: u.partenaires.filter((id) => id !== cibleSuppression),
          enfants: u.enfants.filter((e) => e.id !== cibleSuppression),
        }))
        .filter((u) => u.partenaires.length > 0),
      fratries: arbre.fratries.filter(
        (f) => f.a !== cibleSuppression && f.b !== cibleSuppression,
      ),
    }

    await assert.rejects(
      () =>
        appliquerLot(db.client, {
          arbre: arbreTronque,
          parQui: "agent-coordinateur",
          quoi: "test suppression",
        }),
      (err: unknown) => err instanceof ErreurDonnees && err.code === "suppression",
    )

    // Mode dryRun : valide sans persister
    const arbreNote = structuredClone(arbre)
    arbreNote.personnes[0].notes.push("Note vérifiée en simulation.")
    const simule = await appliquerLot(
      db.client,
      {
        arbre: arbreNote,
        parQui: "agent-coordinateur",
        quoi: "simulation d'ajout de note",
      },
      { dryRun: true },
    )
    assert.equal(simule.simule, true)

    const toujoursIntact = await lireArbre(db.client)
    assert.equal(toujoursIntact?.personnes[0]?.notes.includes("Note vérifiée en simulation."), false)
  } finally {
    await db.fermer()
  }
})
