import assert from "node:assert/strict"
import test from "node:test"
import { arbre } from "@/data/arbre"
import { reponseArchive } from "@/lib/archives"
import { jetonSession } from "@/lib/auth"
import { filtrerBranche } from "@/lib/branche"

test("reponseArchive refuse l'accès anonyme (401) et bloque toute traversée de chemin (404)", async () => {
  const nonAutorise = await reponseArchive({
    nom: "acte-naissance-1894.png",
    cookie: undefined,
    motDePasse: "secret-test",
  })
  assert.equal(nonAutorise.status, 401)

  const jeton = await jetonSession("secret-test")
  const traversee = await reponseArchive({
    nom: "../secret.png",
    cookie: jeton,
    motDePasse: "secret-test",
  })
  assert.equal(traversee.status, 404)
})

test("reponseArchive sert un PNG valide au propriétaire et filtre les actes selon la branche invitée", async () => {
  const jeton = await jetonSession("secret-test")
  const ok = await reponseArchive({
    nom: "acte-naissance-1894.png",
    cookie: jeton,
    motDePasse: "secret-test",
  })
  assert.equal(ok.status, 200)
  assert.equal(ok.headers.get("Content-Type"), "image/png")
  assert.equal(ok.headers.get("Cache-Control"), "private, no-store")

  const octets = new Uint8Array(await ok.arrayBuffer())
  assert.deepEqual([...octets.slice(0, 4)], [0x89, 0x50, 0x4e, 0x47])

  const paternel = filtrerBranche(arbre, "paternel")
  const maternel = filtrerBranche(arbre, "maternel")
  const imagePat = paternel.personnes
    .flatMap((p) => p.sources)
    .find((s): s is { texte: string; image: string } => typeof s !== "string" && Boolean(s.image))?.image

  assert.ok(imagePat)
  const autoriseSurPat = await reponseArchive({ nom: imagePat, branche: paternel })
  assert.equal(autoriseSurPat.status, 200)

  const presentCoteMat = maternel.personnes.some((p) =>
    p.sources.some((s) => typeof s !== "string" && s.image === imagePat),
  )
  if (!presentCoteMat) {
    const refuseSurMat = await reponseArchive({ nom: imagePat, branche: maternel })
    assert.equal(refuseSurMat.status, 404)
  }
})
