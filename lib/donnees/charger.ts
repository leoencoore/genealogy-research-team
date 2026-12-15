import { cache } from "react"
import { arbre as arbreLocal } from "@/data/arbre"
import { journalExemple } from "@/data/journal"
import { CONFIG_FAMILLE } from "@/lib/config-famille"
import type { EntreeJournal } from "@/lib/donnees/modele"
import { clientNeon } from "@/lib/donnees/neon"
import { SQL_LIRE_NOTES_PRIVEES } from "@/lib/donnees/note-privee"
import { lireArbre, lireJournal } from "@/lib/donnees/sql"
import type { Arbre } from "@/lib/types"

export type ChargementArbre =
  | { ok: true; arbre: Arbre; source: "base" | "fichier" }
  | { ok: false; message: string }

const cleBase = () => process.env.DATABASE_URL?.trim() || ""

export const chargerArbre = cache(async (): Promise<ChargementArbre> => {
  const url = cleBase()
  if (!url) {
    return { ok: true, arbre: arbreLocal, source: "fichier" }
  }
  try {
    const sql = clientNeon(url)
    const lu = await lireArbre(sql)
    if (!lu) {
      return {
        ok: false,
        message: "La base de données est initialisée mais aucun arbre n'y a encore été migré (npm run arbre:migrer).",
      }
    }
    return { ok: true, arbre: lu, source: "base" }
  } catch (err) {
    return {
      ok: false,
      message: err instanceof Error ? err.message : "Impossible de charger l'arbre depuis la base.",
    }
  }
})

export const chargerJournal = cache(async (): Promise<EntreeJournal[]> => {
  const url = cleBase()
  if (!url) return journalExemple
  const sql = clientNeon(url)
  return lireJournal(sql)
})

export const chargerNotePrivee = cache(
  async (personneId: string = CONFIG_FAMILLE.idRacineDefaut): Promise<string | null> => {
    const url = cleBase()
    if (!url) {
      if (personneId === CONFIG_FAMILLE.idRacineDefaut) {
        return process.env.NOTE_PRIVEE_RACINE?.trim() || null
      }
      return null
    }
    try {
      const sql = clientNeon(url)
      const { rows } = await sql.query(SQL_LIRE_NOTES_PRIVEES)
      const ligne = rows.find((r) => String(r.personne_id) === personneId)
      return ligne ? String(ligne.note_privee) : null
    } catch {
      return null
    }
  },
)
