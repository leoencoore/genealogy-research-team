import { createHash, randomBytes, randomInt, timingSafeEqual } from "node:crypto"
import type { CoteBranche } from "@/lib/branche"
import { clientNeon } from "@/lib/donnees/neon"
import type { ClientSql } from "@/lib/donnees/modele"

export interface Invitation {
  id: string
  nom: string
  cote: CoteBranche
  creeLe: string
  revoqueeLe: string | null
  actives: number
}

const MAX_ESSAIS = 5
const FENETRE = "15 minutes"
const DUREE_SESSION = "30 days"

const sha = (texte: string) => createHash("sha256").update(texte).digest("hex")
const dbParDefaut = (): ClientSql | null =>
  process.env.DATABASE_URL ? clientNeon(process.env.DATABASE_URL) : null

export function baseConfiguree(): boolean {
  return Boolean(process.env.DATABASE_URL)
}

export async function creerInvitation(
  nom: string,
  cote: CoteBranche,
  db: ClientSql | null = dbParDefaut(),
): Promise<{ id: string; token: string; code: string }> {
  if (!db) throw new Error("DATABASE_URL manquante")
  const id = randomBytes(16).toString("hex")
  const token = randomBytes(24).toString("base64url")
  const code = String(randomInt(0, 100_000_000)).padStart(8, "0")
  const sel = randomBytes(16).toString("hex")
  await db.query(
    `INSERT INTO invitations (id, nom, cote, token_hash, code_hash, code_sel) VALUES ($1, $2, $3, $4, $5, $6)`,
    [id, nom.trim(), cote, sha(token), sha(`${sel}:${code}`), sel],
  )
  return { id, token, code }
}

export async function listerInvitations(db: ClientSql | null = dbParDefaut()): Promise<Invitation[]> {
  if (!db) return []
  const { rows } = await db.query(
    `SELECT i.id, i.nom, i.cote, i.cree_le, i.revoquee_le,
       (SELECT count(*)::int FROM sessions_invitees s WHERE s.invitation_id = i.id AND s.expiration > now()) AS actives
     FROM invitations i ORDER BY i.cree_le DESC`,
  )
  return rows.map((r) => ({
    id: String(r.id),
    nom: String(r.nom),
    cote: r.cote === "maternel" ? "maternel" : "paternel",
    creeLe: new Date(String(r.cree_le)).toISOString(),
    revoqueeLe: r.revoquee_le ? new Date(String(r.revoquee_le)).toISOString() : null,
    actives: Number(r.actives ?? 0),
  }))
}

export async function revoquerInvitation(id: string, db: ClientSql | null = dbParDefaut()): Promise<void> {
  if (!db) throw new Error("DATABASE_URL manquante")
  await db.query(`UPDATE invitations SET revoquee_le = COALESCE(revoquee_le, now()) WHERE id = $1`, [id])
  await db.query(`DELETE FROM sessions_invitees WHERE invitation_id = $1`, [id])
}

export async function connecter(
  token: string,
  code: string,
  db: ClientSql | null = dbParDefaut(),
): Promise<string | null> {
  const chiffres = code.replace(/\s+/g, "")
  if (!db || !token || token.length > 128 || !/^\d{8}$/.test(chiffres)) return null
  const { rows } = await db.query(
    `SELECT id, code_hash, code_sel, revoquee_le, essais,
       debut_essais IS NOT NULL AND debut_essais > now() - interval '${FENETRE}' AS recente
     FROM invitations WHERE token_hash = $1`,
    [sha(token)],
  )
  const inv = rows[0]
  const essais = inv?.recente ? Number(inv.essais) : 0
  if (!inv || inv.revoquee_le || essais >= MAX_ESSAIS) return null
  const recu = Buffer.from(sha(`${inv.code_sel}:${chiffres}`), "hex")
  const attendu = Buffer.from(String(inv.code_hash), "hex")
  if (recu.length !== attendu.length || !timingSafeEqual(recu, attendu)) {
    await db.query(
      `UPDATE invitations SET essais = $2, debut_essais = CASE WHEN $3 THEN debut_essais ELSE now() END WHERE id = $1`,
      [inv.id, essais + 1, Boolean(inv.recente)],
    )
    return null
  }
  await db.query(`UPDATE invitations SET essais = 0, debut_essais = NULL WHERE id = $1`, [inv.id])
  const jeton = randomBytes(32).toString("hex")
  await db.query(
    `INSERT INTO sessions_invitees (id, invitation_id, jeton_hash, expiration)
     VALUES ($1, $2, $3, now() + interval '${DUREE_SESSION}')`,
    [randomBytes(16).toString("hex"), inv.id, sha(jeton)],
  )
  return jeton
}

export async function coteSession(
  jeton: string | undefined,
  db: ClientSql | null = dbParDefaut(),
): Promise<CoteBranche | null> {
  if (!db || !jeton || !/^[0-9a-f]{64}$/.test(jeton)) return null
  try {
    const { rows } = await db.query(
      `SELECT i.cote FROM sessions_invitees s JOIN invitations i ON i.id = s.invitation_id
       WHERE s.jeton_hash = $1 AND s.expiration > now() AND i.revoquee_le IS NULL`,
      [sha(jeton)],
    )
    const cote = rows[0]?.cote
    return cote === "paternel" || cote === "maternel" ? cote : null
  } catch {
    return null
  }
}

export async function fermerSession(
  jeton: string | undefined,
  db: ClientSql | null = dbParDefaut(),
): Promise<void> {
  if (!db || !jeton || !/^[0-9a-f]{64}$/.test(jeton)) return
  try {
    await db.query(`DELETE FROM sessions_invitees WHERE jeton_hash = $1`, [sha(jeton)])
  } catch {}
}
