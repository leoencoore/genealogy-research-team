export function strictementEgal(a: unknown, b: unknown): boolean {
  if (Object.is(a, b)) return true
  if (typeof a !== typeof b || a === null || b === null) return false
  if (Array.isArray(a)) {
    if (!Array.isArray(b) || a.length !== b.length) return false
    return a.every((valeur, index) => strictementEgal(valeur, b[index]))
  }
  if (typeof a === "object" && typeof b === "object") {
    const clesA = Object.keys(a as Record<string, unknown>)
    const clesB = Object.keys(b as Record<string, unknown>)
    if (clesA.length !== clesB.length) return false
    const ensembleB = new Set(clesB)
    for (const cle of clesA) {
      if (!ensembleB.has(cle)) return false
      const valA = (a as Record<string, unknown>)[cle]
      const valB = (b as Record<string, unknown>)[cle]
      if (!strictementEgal(valA, valB)) return false
    }
    return true
  }
  return false
}
