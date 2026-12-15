import assert from "node:assert/strict"
import test from "node:test"
import {
  connecter,
  coteSession,
  creerInvitation,
  fermerSession,
  listerInvitations,
  revoquerInvitation,
} from "@/lib/partages"
import { creerBaseMemoire } from "./memoire-sql"

test("cycle complet des invitations par branche : création, code à 8 chiffres, blocage force brute et révocation", async () => {
  const db = await creerBaseMemoire()
  try {
    const cree = await creerInvitation("Cousine Jeanne", "maternel", db.client)
    assert.match(cree.code, /^\d{8}$/)
    assert.ok(cree.token.length >= 20)

    // Mauvais code refusé
    const mauvais = await connecter(cree.token, "00000000" === cree.code ? "11111111" : "00000000", db.client)
    assert.equal(mauvais, null)

    // Bon code ouvre une session limitée au côté maternel
    const jeton = await connecter(cree.token, cree.code, db.client)
    assert.ok(jeton)
    assert.equal(await coteSession(jeton, db.client), "maternel")

    const liste = await listerInvitations(db.client)
    assert.equal(liste.length, 1)
    assert.equal(liste[0]?.actives, 1)

    // Révocation invalide immédiatement la session active
    await revoquerInvitation(cree.id, db.client)
    assert.equal(await coteSession(jeton, db.client), null)

    // Seconde invitation : verrouillage après 5 tentatives erronées
    const cree2 = await creerInvitation("Oncle Paul", "paternel", db.client)
    const codeFaux = cree2.code === "99999999" ? "88888888" : "99999999"
    for (let i = 0; i < 5; i += 1) {
      assert.equal(await connecter(cree2.token, codeFaux, db.client), null)
    }
    // Même le bon code est refusé pendant la fenêtre de blocage
    assert.equal(await connecter(cree2.token, cree2.code, db.client), null)

    await fermerSession(jeton, db.client)
  } finally {
    await db.fermer()
  }
})
