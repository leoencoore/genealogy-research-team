import { chmodSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs"
import path from "node:path"
import { strictementEgal } from "@/lib/donnees/egalite"
import { empreinteArbre } from "@/lib/donnees/empreinte"
import { ErreurExport } from "@/lib/donnees/erreurs"
import { horlogeParis } from "@/lib/donnees/horloge"
import { composerExport, preparerLot } from "@/lib/donnees/note-privee"
import type { Arbre } from "@/lib/types"

export const DOSSIER_EXPORTS_DEFAUT = "genealogie-exports"

export interface EnveloppeExport {
  exporte_le: string
  empreinte: string
  arbre: Arbre
}

export async function ecrireExport(
  arbre: Arbre,
  dossier: string = DOSSIER_EXPORTS_DEFAUT,
  date: Date = new Date(),
  notesPrivees: ReadonlyMap<string, string> = new Map(),
): Promise<string> {
  const horloge = horlogeParis(date)
  const empreinte = empreinteArbre(arbre)
  const arbreExporte = composerExport(arbre, notesPrivees)
  const enveloppe = {
    exporte_le: horloge.iso,
    empreinte,
    arbre: arbreExporte,
  }
  const contenu = `${JSON.stringify(enveloppe, null, 2)}\n`

  try {
    mkdirSync(dossier, { recursive: true, mode: 0o700 })
    chmodSync(dossier, 0o700)
    const cible = path.join(dossier, `arbre-${horloge.compact}.json`)
    const temporaire = `${cible}.part-${process.pid}`
    writeFileSync(temporaire, contenu, { encoding: "utf8", mode: 0o600 })
    chmodSync(temporaire, 0o600)
    renameSync(temporaire, cible)
    const relu = JSON.parse(readFileSync(cible, "utf8")) as {
      empreinte?: unknown
      arbre?: unknown
    }
    const { arbre: reluValide, notesPrivees: notesRelues } = preparerLot(relu.arbre)
    const exportRelu = composerExport(reluValide, notesRelues)
    if (
      relu.empreinte !== empreinte ||
      empreinteArbre(reluValide) !== empreinte ||
      !strictementEgal(exportRelu, arbreExporte)
    ) {
      throw new ErreurExport("L'export relu ne correspond pas aux données enregistrées.")
    }
    return cible
  } catch (error) {
    if (error instanceof ErreurExport) throw error
    const detail = error instanceof Error ? error.message : "erreur inconnue"
    throw new ErreurExport(`Échec de l'export local (${detail}).`)
  }
}
