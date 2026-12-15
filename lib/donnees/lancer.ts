import { ecrireExport } from "@/lib/donnees/export"
import type { ClientSql } from "@/lib/donnees/modele"
import { SQL_LIRE_NOTES_PRIVEES } from "@/lib/donnees/note-privee"
import {
  appliquerLot,
  lireArbre,
  type LotEcriture,
  type ResultatEcriture,
} from "@/lib/donnees/sql"

export interface OptionsLancement {
  dryRun: boolean
  autoriserSuppressions: boolean
  dossierExports: string
  maintenant?: Date
}

export interface BilanLancement {
  resultat: ResultatEcriture
  exportChemin: string | null
}

export async function executerLot(
  client: ClientSql,
  lot: LotEcriture,
  options: OptionsLancement,
): Promise<BilanLancement> {
  const maintenant = options.maintenant ?? new Date()
  const resultat = await appliquerLot(
    client,
    { ...lot, quand: maintenant },
    {
      dryRun: options.dryRun,
      autoriserSuppressions: options.autoriserSuppressions,
    },
  )
  if (resultat.simule) {
    return { resultat, exportChemin: null }
  }
  const [enregistre, notesReponse] = await Promise.all([
    lireArbre(client),
    client.query(SQL_LIRE_NOTES_PRIVEES),
  ])
  if (!enregistre) {
    throw new Error("Base vide après écriture.")
  }
  const notesPrivees = new Map<string, string>()
  for (const ligne of notesReponse.rows) {
    notesPrivees.set(String(ligne.personne_id), String(ligne.note_privee))
  }
  const exportChemin = await ecrireExport(
    enregistre,
    options.dossierExports,
    maintenant,
    notesPrivees,
  )
  return { resultat, exportChemin }
}
