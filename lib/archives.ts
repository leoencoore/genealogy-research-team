import { get } from "@vercel/blob"
import { NextResponse } from "next/server"
import { lireArchiveFictive } from "@/lib/archive-fictive"
import { verifierSession } from "@/lib/auth"
import type { Arbre } from "@/lib/types"

const NOM_IMAGE = /^[a-z0-9][a-z0-9._-]{0,120}\.(png|jpg|jpeg|webp)$/

const TYPES: Record<string, string> = {
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  webp: "image/webp",
}

const ENTETES_PRIVES = {
  "Cache-Control": "private, no-store",
  "X-Robots-Tag": "noindex, nofollow, noarchive",
  "Referrer-Policy": "no-referrer",
  "X-Content-Type-Options": "nosniff",
} as const

export type LecteurArchive = (nom: string) => Promise<Uint8Array | null>

export function nomImageValide(nom: unknown): nom is string {
  return typeof nom === "string" && NOM_IMAGE.test(nom) && !nom.includes("..")
}

function typeImage(nom: string): string {
  const ext = nom.split(".").pop() ?? ""
  return TYPES[ext] ?? "application/octet-stream"
}

export async function lireBlobPrive(nom: string): Promise<Uint8Array | null> {
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    if (process.env.NODE_ENV === "production" && process.env.DATABASE_URL) return null
    return lireArchiveFictive(nom)
  }
  const resultat = await get(nom, { access: "private", useCache: false })
  if (!resultat || resultat.statusCode !== 200 || !resultat.stream) return null
  return new Uint8Array(await new Response(resultat.stream).arrayBuffer())
}

export async function reponseArchive(options: {
  nom: string
  cookie?: string
  motDePasse?: string
  branche?: Arbre | null
  telechargement?: boolean
  lire?: LecteurArchive
}): Promise<NextResponse> {
  const autorise = options.branche
    ? true
    : await verifierSession(options.cookie, options.motDePasse)
  if (!autorise) {
    return new NextResponse("Non autorisé.", { status: 401, headers: ENTETES_PRIVES })
  }
  if (!nomImageValide(options.nom)) {
    return new NextResponse("Introuvable.", { status: 404, headers: ENTETES_PRIVES })
  }
  if (
    options.branche &&
    !options.branche.personnes.some((p) =>
      p.sources.some((s) => typeof s !== "string" && s.image === options.nom),
    )
  ) {
    return new NextResponse("Introuvable.", { status: 404, headers: ENTETES_PRIVES })
  }
  const lire = options.lire ?? lireBlobPrive
  let octets: Uint8Array | null = null
  try {
    octets = await lire(options.nom)
  } catch {
    return new NextResponse("Archive indisponible.", { status: 503, headers: ENTETES_PRIVES })
  }
  if (!octets) {
    return new NextResponse("Introuvable.", { status: 404, headers: ENTETES_PRIVES })
  }
  const mode = options.telechargement ? "attachment" : "inline"
  return new NextResponse(Buffer.from(octets), {
    status: 200,
    headers: {
      ...ENTETES_PRIVES,
      "Content-Type": typeImage(options.nom),
      "Content-Length": String(octets.byteLength),
      "Content-Disposition": `${mode}; filename="${options.nom}"`,
    },
  })
}
