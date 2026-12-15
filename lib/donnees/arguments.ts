import { ErreurDonnees } from "@/lib/donnees/erreurs"
import { DOSSIER_EXPORTS_DEFAUT } from "@/lib/donnees/export"
import { preparerLot } from "@/lib/donnees/note-privee"
import type { LotEcriture } from "@/lib/donnees/sql"

export interface OptionsCli {
  lot?: string
  fichierCle?: string
  dossierExports: string
  dryRun: boolean
  autoriserSuppressions: boolean
  parQui?: string
  quoi?: string
}

export function lireOptions(argv: readonly string[]): OptionsCli {
  const options: OptionsCli = {
    dossierExports: process.env.GENEALOGIE_EXPORTS_DIR?.trim() || DOSSIER_EXPORTS_DEFAUT,
    dryRun: false,
    autoriserSuppressions: false,
  }
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i]
    const suivant = () => {
      const valeur = argv[i + 1]
      if (!valeur || valeur.startsWith("--")) {
        throw new ErreurDonnees("validation", `Valeur attendue après ${arg}`)
      }
      i += 1
      return valeur
    }
    if (arg === "--dry-run") options.dryRun = true
    else if (arg === "--autoriser-suppressions") options.autoriserSuppressions = true
    else if (arg === "--lot") options.lot = suivant()
    else if (arg === "--database-url-file") options.fichierCle = suivant()
    else if (arg === "--exports-dir") options.dossierExports = suivant()
    else if (arg === "--par-qui") options.parQui = suivant()
    else if (arg === "--quoi") options.quoi = suivant()
    else throw new ErreurDonnees("validation", `Option inconnue : ${arg}`)
  }
  return options
}

export function lireLotJson(
  texte: string,
  surcharges: { parQui?: string; quoi?: string },
): LotEcriture {
  let brut: unknown
  try {
    brut = JSON.parse(texte)
  } catch {
    throw new ErreurDonnees("validation", "JSON illisible.")
  }
  if (!brut || typeof brut !== "object" || Array.isArray(brut)) {
    throw new ErreurDonnees("validation", "Objet JSON attendu.")
  }
  const entree = brut as Record<string, unknown>
  if (!("arbre" in entree)) {
    throw new ErreurDonnees(
      "validation",
      "Le fichier doit envelopper les données sous { par_qui, quoi, arbre }.",
    )
  }
  const parQui = (surcharges.parQui ?? (typeof entree.par_qui === "string" ? entree.par_qui : "")).trim()
  const quoi = (surcharges.quoi ?? (typeof entree.quoi === "string" ? entree.quoi : "")).trim()
  if (!parQui) throw new ErreurDonnees("validation", "par_qui manquant (ou --par-qui).")
  if (!quoi) throw new ErreurDonnees("validation", "quoi manquant (ou --quoi).")
  const { arbre, notesPrivees } = preparerLot(entree.arbre)
  return { arbre, notesPrivees, parQui, quoi }
}
