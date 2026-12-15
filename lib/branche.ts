import type { Arbre } from "./types"
import { arbreVisible } from "./visibilite"

export type CoteBranche = "paternel" | "maternel"

export function filtrerBranche(arbre: Arbre, cote: CoteBranche): Arbre {
  const parId = new Map(arbre.personnes.map((p) => [p.id, p]))
  const racine =
    arbre.personnes.find((p) => p.generation === 1 && !p.vide) ??
    arbre.personnes.find((p) => p.generation === 1)
  if (!racine) return structuredClone(arbre)

  const unionParents = arbre.unions.find((u) => u.enfants.some((e) => e.id === racine.id))
  if (!unionParents) return structuredClone(arbre)

  const parentCible = unionParents.partenaires.find((id) => {
    const fiche = parId.get(id)
    return cote === "maternel" ? fiche?.sexe === "femme" : fiche?.sexe !== "femme"
  })
  const autreParent = unionParents.partenaires.find((id) => id !== parentCible)

  const sangDuCote = new Set<string>()
  const retenus = new Set<string>([racine.id])
  if (parentCible) {
    sangDuCote.add(parentCible)
    retenus.add(parentCible)
  }
  if (autreParent) {
    retenus.add(autreParent)
  }

  const fileDesc = [racine.id]
  while (fileDesc.length > 0) {
    const courant = fileDesc.shift()!
    for (const u of arbre.unions) {
      if (u.partenaires.includes(courant)) {
        for (const p of u.partenaires) retenus.add(p)
        for (const e of u.enfants) {
          if (!retenus.has(e.id)) {
            retenus.add(e.id)
            fileDesc.push(e.id)
          }
        }
      }
    }
  }

  let changement = true
  while (changement) {
    changement = false
    for (const u of arbre.unions) {
      if (u.enfants.some((e) => sangDuCote.has(e.id))) {
        for (const p of u.partenaires) {
          if (p !== autreParent && !sangDuCote.has(p)) {
            sangDuCote.add(p)
            retenus.add(p)
            changement = true
          }
        }
        for (const e of u.enfants) {
          if (e.id !== racine.id && !sangDuCote.has(e.id)) {
            sangDuCote.add(e.id)
            retenus.add(e.id)
            changement = true
          }
        }
      }
    }
    for (const fr of arbre.fratries) {
      if (sangDuCote.has(fr.a) && fr.a !== racine.id && !sangDuCote.has(fr.b) && fr.b !== autreParent) {
        sangDuCote.add(fr.b)
        retenus.add(fr.b)
        changement = true
      }
      if (sangDuCote.has(fr.b) && fr.b !== racine.id && !sangDuCote.has(fr.a) && fr.a !== autreParent) {
        sangDuCote.add(fr.a)
        retenus.add(fr.a)
        changement = true
      }
    }
  }

  const descSang = [...sangDuCote]
  while (descSang.length > 0) {
    const courant = descSang.shift()!
    for (const u of arbre.unions) {
      if (u.partenaires.includes(courant) && !(autreParent && u.partenaires.includes(autreParent))) {
        for (const p of u.partenaires) retenus.add(p)
        for (const e of u.enfants) {
          if (!sangDuCote.has(e.id) && e.id !== racine.id) {
            sangDuCote.add(e.id)
            retenus.add(e.id)
            descSang.push(e.id)
          }
        }
      }
    }
  }

  const filtre = arbreVisible(arbre, retenus)
  return {
    ...filtre,
    unions: filtre.unions.filter((u) => {
      if (autreParent && u.partenaires.includes(autreParent)) {
        return u.id === unionParents.id
      }
      return u.partenaires.some((p) => sangDuCote.has(p) || p === racine.id || !parId.has(p))
    }),
    fratries: filtre.fratries.filter(
      (f) =>
        (sangDuCote.has(f.a) || f.a === racine.id) &&
        (sangDuCote.has(f.b) || f.b === racine.id),
    ),
  }
}
