import { readFileSync, statSync } from "node:fs"
import { ErreurDonnees } from "@/lib/donnees/erreurs"

const MOTIF_URL = /postgres(?:ql)?:\/\/[^\s"'`]+/gi

export function masquer(texte: string, secret?: string): string {
  let propre = texte.replace(MOTIF_URL, "postgres://[masque]")
  if (secret && secret.length >= 6) {
    propre = propre.split(secret).join("[masque]")
    try {
      const url = new URL(secret)
      if (url.password) propre = propre.split(url.password).join("[masque]")
      if (url.host) propre = propre.split(url.host).join("[hote-masque]")
    } catch {
      // Chaîne invalide : déjà remplacée dans son ensemble.
    }
  }
  return propre
}

export function messagePour(error: unknown, secret?: string): string {
  const brut = error instanceof Error ? error.message : "erreur inconnue"
  return masquer(brut, secret)
}

export function resoudreCle(envUrl: string | undefined, fichierCle: string | undefined): string {
  if (fichierCle) {
    let stats
    try {
      stats = statSync(fichierCle)
    } catch {
      throw new ErreurDonnees("validation", `Fichier de clé introuvable : ${fichierCle}`)
    }
    if ((stats.mode & 0o077) !== 0) {
      throw new ErreurDonnees(
        "validation",
        `Permissions trop larges sur ${fichierCle} : attendu 600.`,
      )
    }
    const contenu = readFileSync(fichierCle, "utf8").trim()
    if (!contenu) {
      throw new ErreurDonnees("validation", `Fichier de clé vide : ${fichierCle}`)
    }
    return contenu
  }
  const depuisEnv = envUrl?.trim()
  if (!depuisEnv) {
    throw new ErreurDonnees(
      "validation",
      "Clé manquante : définir DATABASE_URL ou passer --database-url-file.",
    )
  }
  return depuisEnv
}
