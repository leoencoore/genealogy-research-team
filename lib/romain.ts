const VALEURS: readonly [number, string][] = [
  [1000, "M"],
  [900, "CM"],
  [500, "D"],
  [400, "CD"],
  [100, "C"],
  [90, "XC"],
  [50, "L"],
  [40, "XL"],
  [10, "X"],
  [9, "IX"],
  [5, "V"],
  [4, "IV"],
  [1, "I"],
]

export function romain(n: number): string {
  if (!Number.isInteger(n) || n < 1) return String(n)
  let reste = n
  let sortie = ""
  for (const [valeur, lettres] of VALEURS) {
    while (reste >= valeur) {
      sortie += lettres
      reste -= valeur
    }
  }
  return sortie
}
