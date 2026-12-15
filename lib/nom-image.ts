const NOM_IMAGE = /^[a-z0-9][a-z0-9-]{0,60}\.(?:jpe?g|png|webp)$/

/** Nom de fichier admis dans le store privé. Refuse une URL, un chemin et une extension inconnue. */
export function nomImageSur(nom: string | undefined | null): string | null {
  if (!nom) return null
  const propre = nom.trim()
  if (!NOM_IMAGE.test(propre)) return null
  if (propre.includes("..") || propre.includes("/") || propre.includes("\\")) return null
  return propre
}

export function typeMime(nom: string): string {
  if (nom.endsWith(".png")) return "image/png"
  if (nom.endsWith(".webp")) return "image/webp"
  return "image/jpeg"
}
