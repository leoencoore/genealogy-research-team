export class ErreurDonnees extends Error {
  readonly code: "validation" | "integrite" | "suppression"

  constructor(code: "validation" | "integrite" | "suppression", message: string) {
    super(message)
    this.name = "ErreurDonnees"
    this.code = code
  }
}

export class ErreurExport extends Error {
  constructor(message: string) {
    super(message)
    this.name = "ErreurExport"
  }
}
