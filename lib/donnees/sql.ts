import { COMPTES_VIDES, comptes } from "@/lib/donnees/comptes"
import { decomposer, reconstruire } from "@/lib/donnees/convertir"
import { strictementEgal } from "@/lib/donnees/egalite"
import { empreinteArbre } from "@/lib/donnees/empreinte"
import { ErreurDonnees } from "@/lib/donnees/erreurs"
import { decrireModification } from "@/lib/donnees/journal"
import {
  COLONNES_ARBRE,
  COLONNES_ENFANT,
  COLONNES_FRATRIE,
  COLONNES_JOURNAL,
  COLONNES_NOTE,
  COLONNES_PARTENAIRE,
  COLONNES_PERSONNE,
  COLONNES_SOURCE,
  COLONNES_UNION,
  type ClientSql,
  type Comptes,
  type DetailsModification,
  type EntreeJournal,
  type LigneArbre,
  type LigneEnfant,
  type LigneFratrie,
  type LigneNote,
  type LignePartenaire,
  type LignePersonne,
  type LignesArbre,
  type LigneSource,
  type LigneUnion,
} from "@/lib/donnees/modele"
import {
  notesPriveesEgales,
  SQL_INSERER_NOTE_PRIVEE,
  SQL_LIRE_NOTES_PRIVEES,
} from "@/lib/donnees/note-privee"
import { validerArbre } from "@/lib/donnees/valider"
import type { Arbre } from "@/lib/types"

function placeholders(colonnes: readonly string[]): string {
  return colonnes.map((_, idx) => `$${idx + 1}`).join(", ")
}

function insertion(table: string, colonnes: readonly string[]): string {
  return `INSERT INTO ${table} (${colonnes.join(", ")}) VALUES (${placeholders(colonnes)})`
}

export const SQL_BEGIN = "BEGIN"
export const SQL_COMMIT = "COMMIT"
export const SQL_ROLLBACK = "ROLLBACK"
export const SQL_VIDER =
  "TRUNCATE TABLE fratries, union_enfants, union_partenaires, unions, personne_sources, personne_notes, personne_notes_privees, personnes, arbre"

export const SQL_LIRE_ARBRE = `SELECT ${COLONNES_ARBRE.join(", ")} FROM arbre WHERE id = 1`
export const SQL_LIRE_PERSONNES = `SELECT ${COLONNES_PERSONNE.join(", ")} FROM personnes ORDER BY ordre ASC, id ASC`
export const SQL_LIRE_NOTES = `SELECT ${COLONNES_NOTE.join(", ")} FROM personne_notes ORDER BY personne_id ASC, position ASC`
export const SQL_LIRE_SOURCES = `SELECT ${COLONNES_SOURCE.join(", ")} FROM personne_sources ORDER BY personne_id ASC, position ASC`
export const SQL_LIRE_UNIONS = `SELECT ${COLONNES_UNION.join(", ")} FROM unions ORDER BY position ASC`
export const SQL_LIRE_PARTENAIRES = `SELECT ${COLONNES_PARTENAIRE.join(", ")} FROM union_partenaires ORDER BY union_id ASC, position ASC`
export const SQL_LIRE_ENFANTS = `SELECT ${COLONNES_ENFANT.join(", ")} FROM union_enfants ORDER BY union_id ASC, position ASC`
export const SQL_LIRE_FRATRIES = `SELECT ${COLONNES_FRATRIE.join(", ")} FROM fratries ORDER BY position ASC`
export const SQL_LIRE_JOURNAL =
  "SELECT id, quand, par_qui, quoi, details FROM journal_modifications ORDER BY quand DESC, id DESC LIMIT $1"

export const SQL_INSERER_ARBRE = insertion("arbre", COLONNES_ARBRE)
export const SQL_INSERER_PERSONNE = insertion("personnes", COLONNES_PERSONNE)
export const SQL_INSERER_NOTE = insertion("personne_notes", COLONNES_NOTE)
export const SQL_INSERER_SOURCE = insertion("personne_sources", COLONNES_SOURCE)
export const SQL_INSERER_UNION = insertion("unions", COLONNES_UNION)
export const SQL_INSERER_PARTENAIRE = insertion("union_partenaires", COLONNES_PARTENAIRE)
export const SQL_INSERER_ENFANT = insertion("union_enfants", COLONNES_ENFANT)
export const SQL_INSERER_FRATRIE = insertion("fratries", COLONNES_FRATRIE)
export const SQL_INSERER_JOURNAL = insertion("journal_modifications", COLONNES_JOURNAL)

function valeurs<K extends string>(
  ligne: Record<K, unknown>,
  colonnes: readonly K[],
): unknown[] {
  return colonnes.map((colonne) => ligne[colonne])
}

export async function lireArbre(client: ClientSql): Promise<Arbre | null> {
  const tete = await client.query(SQL_LIRE_ARBRE)
  if (tete.rows.length === 0) return null

  const [personnes, notes, sources, unions, partenaires, enfants, fratries] = await Promise.all([
    client.query(SQL_LIRE_PERSONNES),
    client.query(SQL_LIRE_NOTES),
    client.query(SQL_LIRE_SOURCES),
    client.query(SQL_LIRE_UNIONS),
    client.query(SQL_LIRE_PARTENAIRES),
    client.query(SQL_LIRE_ENFANTS),
    client.query(SQL_LIRE_FRATRIES),
  ])

  const lignes: LignesArbre = {
    arbre: {
      id: Number((tete.rows[0] as unknown as LigneArbre).id),
      titre: String((tete.rows[0] as unknown as LigneArbre).titre),
    },
    personnes: (personnes.rows as unknown as LignePersonne[]).map((ligne) => ({
      ...ligne,
      generation: Number(ligne.generation),
      ordre: Number(ligne.ordre),
    })),
    notes: (notes.rows as unknown as LigneNote[]).map((ligne) => ({
      ...ligne,
      position: Number(ligne.position),
    })),
    sources: (sources.rows as unknown as LigneSource[]).map((ligne) => ({
      ...ligne,
      position: Number(ligne.position),
      vue: ligne.vue === null || ligne.vue === undefined ? null : Number(ligne.vue),
    })),
    unions: (unions.rows as unknown as LigneUnion[]).map((ligne) => ({
      ...ligne,
      position: Number(ligne.position),
    })),
    partenaires: (partenaires.rows as unknown as LignePartenaire[]).map((ligne) => ({
      ...ligne,
      position: Number(ligne.position),
    })),
    enfants: (enfants.rows as unknown as LigneEnfant[]).map((ligne) => ({
      ...ligne,
      position: Number(ligne.position),
    })),
    fratries: (fratries.rows as unknown as LigneFratrie[]).map((ligne) => ({
      ...ligne,
      position: Number(ligne.position),
    })),
  }

  return validerArbre(reconstruire(lignes))
}

export async function lireJournal(client: ClientSql, limite = 100): Promise<EntreeJournal[]> {
  const entier = Math.max(1, Math.min(500, Math.trunc(limite)))
  const reponse = await client.query(SQL_LIRE_JOURNAL, [entier])
  return reponse.rows.map((ligne) => {
    const brutQuand = ligne.quand
    const quand = brutQuand instanceof Date ? brutQuand.toISOString() : String(brutQuand)
    const details =
      ligne.details && typeof ligne.details === "object" && !Array.isArray(ligne.details)
        ? (ligne.details as DetailsModification)
        : null
    return {
      id: Number(ligne.id),
      quand,
      parQui: String(ligne.par_qui),
      quoi: String(ligne.quoi),
      details,
    }
  })
}

export interface LotEcriture {
  arbre: Arbre
  notesPrivees?: ReadonlyMap<string, string>
  parQui: string
  quoi: string
  quand?: Date
}

export interface OptionsEcriture {
  dryRun?: boolean
  autoriserSuppressions?: boolean
}

export interface ResultatEcriture {
  simule: boolean
  parQui: string
  quoi: string
  quand: string
  comptesAvant: Comptes
  comptesApres: Comptes
  empreinteAvant: string | null
  empreinteApres: string
  details: DetailsModification
}

async function lireNotesPrivees(client: ClientSql): Promise<Map<string, string>> {
  const reponse = await client.query(SQL_LIRE_NOTES_PRIVEES)
  const notes = new Map<string, string>()
  for (const ligne of reponse.rows) {
    notes.set(String(ligne.personne_id), String(ligne.note_privee))
  }
  return notes
}

async function insererLignes(
  client: ClientSql,
  lignes: LignesArbre,
  notesPrivees: ReadonlyMap<string, string>,
): Promise<void> {
  await client.query(SQL_INSERER_ARBRE, valeurs(lignes.arbre as unknown as Record<string, unknown>, COLONNES_ARBRE))
  for (const ligne of lignes.personnes) {
    await client.query(SQL_INSERER_PERSONNE, valeurs(ligne as unknown as Record<string, unknown>, COLONNES_PERSONNE))
  }
  for (const [personneId, texte] of notesPrivees) {
    await client.query(SQL_INSERER_NOTE_PRIVEE, [personneId, texte])
  }
  for (const ligne of lignes.notes) {
    await client.query(SQL_INSERER_NOTE, valeurs(ligne as unknown as Record<string, unknown>, COLONNES_NOTE))
  }
  for (const ligne of lignes.sources) {
    await client.query(SQL_INSERER_SOURCE, valeurs(ligne as unknown as Record<string, unknown>, COLONNES_SOURCE))
  }
  for (const ligne of lignes.unions) {
    await client.query(SQL_INSERER_UNION, valeurs(ligne as unknown as Record<string, unknown>, COLONNES_UNION))
  }
  for (const ligne of lignes.partenaires) {
    await client.query(
      SQL_INSERER_PARTENAIRE,
      valeurs(ligne as unknown as Record<string, unknown>, COLONNES_PARTENAIRE),
    )
  }
  for (const ligne of lignes.enfants) {
    await client.query(SQL_INSERER_ENFANT, valeurs(ligne as unknown as Record<string, unknown>, COLONNES_ENFANT))
  }
  for (const ligne of lignes.fratries) {
    await client.query(SQL_INSERER_FRATRIE, valeurs(ligne as unknown as Record<string, unknown>, COLONNES_FRATRIE))
  }
}

export async function appliquerLot(
  client: ClientSql,
  lot: LotEcriture,
  options: OptionsEcriture = {},
): Promise<ResultatEcriture> {
  const propre = validerArbre(lot.arbre)
  const parQui = lot.parQui.trim()
  const quoi = lot.quoi.trim()
  if (!parQui) throw new ErreurDonnees("validation", "parQui manquant")
  if (!quoi) throw new ErreurDonnees("validation", "quoi manquant")

  const lignes = decomposer(propre)
  const instant = (lot.quand ?? new Date()).toISOString()

  await client.query(SQL_BEGIN)
  try {
    const [avant, notesAvant] = await Promise.all([
      lireArbre(client),
      lireNotesPrivees(client),
    ])
    const notesApres = lot.notesPrivees ?? notesAvant
    const details = decrireModification(avant, propre)
    if (!notesPriveesEgales(notesAvant, notesApres)) {
      details.notePriveeModifiee = true
    }

    const suppressions =
      details.personnes.supprimees.length +
      details.unions.supprimees.length +
      details.fratries.supprimees.length

    if (suppressions > 0 && !options.autoriserSuppressions) {
      throw new ErreurDonnees(
        "suppression",
        `Ce lot supprime ${details.personnes.supprimees.length} personne(s), ${details.unions.supprimees.length} union(s), ${details.fratries.supprimees.length} fratrie(s). Passer --autoriser-suppressions si c'est voulu.`,
      )
    }

    await client.query(SQL_VIDER)
    await insererLignes(client, lignes, notesApres)

    const [relu, notesRelues] = await Promise.all([
      lireArbre(client),
      lireNotesPrivees(client),
    ])
    if (!relu || !strictementEgal(relu, propre) || !notesPriveesEgales(notesRelues, notesApres)) {
      throw new ErreurDonnees(
        "integrite",
        "La relecture dans la transaction ne correspond pas au lot envoyé.",
      )
    }
    const empreinteRelue = empreinteArbre(relu)
    if (empreinteRelue !== details.empreinteApres) {
      throw new ErreurDonnees("integrite", "Empreinte relue différente de l'empreinte attendue.")
    }

    if (options.dryRun) {
      await client.query(SQL_ROLLBACK)
      return {
        simule: true,
        parQui,
        quoi,
        quand: instant,
        comptesAvant: avant ? comptes(avant) : { ...COMPTES_VIDES },
        comptesApres: details.apres,
        empreinteAvant: details.empreinteAvant,
        empreinteApres: details.empreinteApres,
        details,
      }
    }

    await client.query(SQL_INSERER_JOURNAL, [
      instant,
      parQui,
      quoi,
      JSON.stringify(details),
    ])
    await client.query(SQL_COMMIT)

    return {
      simule: false,
      parQui,
      quoi,
      quand: instant,
      comptesAvant: details.avant,
      comptesApres: details.apres,
      empreinteAvant: details.empreinteAvant,
      empreinteApres: details.empreinteApres,
      details,
    }
  } catch (error) {
    try {
      await client.query(SQL_ROLLBACK)
    } catch {
      // Déjà annulée par le serveur.
    }
    throw error
  }
}

export function decouperSql(texte: string): string[] {
  return texte
    .split(/;\s*(?:\r?\n|$)/)
    .map((bloc) => bloc.trim())
    .filter((bloc) => bloc.length > 0)
}

export async function appliquerSchema(client: ClientSql, sqlContenu: string): Promise<number> {
  const instructions = decouperSql(sqlContenu)
  await client.query(SQL_BEGIN)
  try {
    for (const instruction of instructions) {
      await client.query(instruction)
    }
    await client.query(SQL_COMMIT)
    return instructions.length
  } catch (error) {
    try {
      await client.query(SQL_ROLLBACK)
    } catch {
      // Déjà annulée.
    }
    throw error
  }
}

export function lotMigration(arbre: Arbre, quand?: Date): LotEcriture {
  const c = comptes(arbre)
  return {
    arbre,
    parQui: "migration",
    quoi: `migration initiale depuis data/arbre.ts (${c.personnes} personnes, ${c.unions} unions, ${c.fratries} fratries, ${c.sources} sources)`,
    quand,
  }
}
