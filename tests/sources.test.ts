import assert from "node:assert/strict"
import test from "node:test"
import { metadonneesSource, preparerSource, sourceClaire } from "@/lib/sources"

test("sourceClaire développe les cotes AD et les liens matchID INSEE", () => {
  const s1 = sourceClaire("acte de naissance Fougères 1869 n° 204, AD35 10 NUM 35115 vue 52")
  assert.ok(s1.texte.includes("Archives d'Ille-et-Vilaine"))
  assert.ok(s1.texte.includes("registre 10 NUM 35115"))
  assert.ok(s1.texte.includes("vue 52"))

  const s2 = sourceClaire("index INSEE des décès, matchID abc123def456, acte n° 88")
  assert.equal(s2.liens[0]?.url, "https://deces.matchid.io/id/abc123def456")
  assert.match(s2.texte, /fichier des décès de l'INSEE/i)
})

test("preparerSource et metadonneesSource extraient le type, la vue et l'image", () => {
  const prep = preparerSource({
    texte: "Acte de mariage Beaune (21) n° 19 du 14/05/1921, AD21 2 E 054 vue 18",
    url: "https://archives.cotedor.fr/registre-1921",
    vue: 18,
    image: "acte-mariage-1921.png",
  })
  assert.equal(prep.type, "etat-civil")
  assert.equal(prep.image, "acte-mariage-1921.png")
  assert.equal(prep.vue, 18)
  assert.equal(prep.liens[0]?.libelle, "voir la vue 18")

  const meta = metadonneesSource(prep)
  assert.equal(meta.depot, "Archives de la Côte-d'Or")
})
