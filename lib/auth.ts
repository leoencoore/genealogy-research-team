export const COOKIE_NOM = "arbre_session"
export const COOKIE_INVITE = "arbre_invite"
export const COOKIE_APERCU = "arbre_apercu"
export const COOKIE_MAX_AGE = 60 * 60 * 24 * 30

export type RoleAcces = "proprietaire" | "invite"

const MESSAGE = "acces-arbre-genealogie-v1"

export function formatInviteValide(valeur: string | undefined): valeur is string {
  return typeof valeur === "string" && /^[0-9a-f]{64}$/.test(valeur)
}

function versHex(octets: Uint8Array): string {
  let resultat = ""
  for (const octet of octets) {
    resultat += octet.toString(16).padStart(2, "0")
  }
  return resultat
}

function egalTempsConstant(a: string, b: string): boolean {
  if (a.length !== b.length) return false
  let diff = 0
  for (let i = 0; i < a.length; i += 1) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i)
  }
  return diff === 0
}

export async function jetonSession(motDePasse: string): Promise<string> {
  const encodeur = new TextEncoder()
  const cle = await crypto.subtle.importKey(
    "raw",
    encodeur.encode(motDePasse),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  )
  const signature = await crypto.subtle.sign(
    "HMAC",
    cle,
    encodeur.encode(MESSAGE),
  )
  return versHex(new Uint8Array(signature))
}

export async function verifierSession(
  jeton: string | undefined,
  motDePasse: string | undefined,
): Promise<boolean> {
  if (!jeton || !motDePasse) return false
  const attendu = await jetonSession(motDePasse)
  return egalTempsConstant(jeton, attendu)
}

export function verifierMotDePasse(
  saisi: string,
  attendu: string | undefined,
): boolean {
  if (!attendu) return false
  const encodeur = new TextEncoder()
  const a = encodeur.encode(saisi)
  const b = encodeur.encode(attendu)
  const longueur = Math.max(a.length, b.length, 1)
  let diff = a.length ^ b.length
  for (let i = 0; i < longueur; i += 1) {
    diff |= (a[i] ?? 0) ^ (b[i] ?? 0)
  }
  return diff === 0
}
