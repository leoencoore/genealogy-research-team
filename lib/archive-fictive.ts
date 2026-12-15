import { deflateSync } from "node:zlib"

/**
 * Génère en mémoire une planche PNG d'archive fictive (parchemin sépia, cadre double,
 * lignes d'écriture simulées et sceau de marge) pour le mode localhost / démo sans Blob.
 * Aucun fichier externe, aucune donnée réelle et aucune chaîne d'URL dans les octets.
 */
const ARCHIVES_FICTIVES: Record<string, number> = {
  "acte-naissance-1894.png": 11,
  "acte-mariage-1921.png": 23,
  "acte-bapteme-1786.png": 37,
  "matricule-1914.png": 53,
}

const TABLE_CRC = (() => {
  const table = new Uint32Array(256)
  for (let n = 0; n < 256; n += 1) {
    let c = n
    for (let k = 0; k < 8; k += 1) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
    }
    table[n] = c >>> 0
  }
  return table
})()

function crc32(octets: Uint8Array): number {
  let c = 0xffffffff
  for (const octet of octets) {
    c = TABLE_CRC[(c ^ octet) & 0xff]! ^ (c >>> 8)
  }
  return (c ^ 0xffffffff) >>> 0
}

function blocPng(type: string, donnees: Uint8Array): Buffer {
  const entete = Buffer.alloc(8)
  entete.writeUInt32BE(donnees.length, 0)
  entete.write(type, 4, 4, "ascii")
  const corps = Buffer.concat([entete.subarray(4), Buffer.from(donnees)])
  const pied = Buffer.alloc(4)
  pied.writeUInt32BE(crc32(corps), 0)
  return Buffer.concat([entete, Buffer.from(donnees), pied])
}

const cache = new Map<string, Uint8Array>()

export function lireArchiveFictive(nom: string): Uint8Array | null {
  const graine = ARCHIVES_FICTIVES[nom]
  if (graine === undefined) return null
  const existant = cache.get(nom)
  if (existant) return existant

  const largeur = 480
  const hauteur = 640
  const brut = Buffer.alloc((largeur * 3 + 1) * hauteur)

  for (let y = 0; y < hauteur; y += 1) {
    const debutLigne = y * (largeur * 3 + 1)
    brut[debutLigne] = 0
    for (let x = 0; x < largeur; x += 1) {
      const grain = (((x * 17 + y * 31 + graine * 13) ^ (x * y)) & 7) - 3
      let r = 244 + grain
      let g = 236 + grain
      let b = 217 + grain

      const bordExterne = x === 22 || x === largeur - 23 || y === 22 || y === hauteur - 23
      const bordInterne = x === 28 || x === largeur - 29 || y === 28 || y === hauteur - 29
      const margeGauche = x === 112 && y > 36 && y < hauteur - 36

      if (bordExterne || bordInterne) {
        r = 138
        g = 104
        b = 72
      } else if (margeGauche) {
        r = 186
        g = 152
        b = 118
      } else if (y > 68 && y < hauteur - 76 && (y - 68) % 24 < 3 && x > 128 && x < largeur - 52) {
        const finLigne = largeur - 56 - (((y * 7 + graine * 19) % 5) * 26)
        const coupure = (x + y * 3 + graine) % 29 === 0
        if (x < finLigne && !coupure) {
          const modulation = ((x * 5 + y + graine) % 11) < 8
          if (modulation) {
            r = 68
            g = 49
            b = 36
          }
        }
      } else if (y > 96 && y < 290 && (y - 96) % 18 < 2 && x > 42 && x < 98) {
        if ((x + y + graine) % 9 !== 0) {
          r = 112
          g = 76
          b = 52
        }
      }

      const dx = x - (largeur - 96)
      const dy = y - (hauteur - 92)
      const dist2 = dx * dx + dy * dy
      if (dist2 >= 420 && dist2 <= 780) {
        r = 130
        g = 44
        b = 52
      } else if (dist2 < 420 && dist2 > 220 && (dx + dy) % 5 === 0) {
        r = 150
        g = 62
        b = 68
      }

      const offset = debutLigne + 1 + x * 3
      brut[offset] = Math.max(0, Math.min(255, r))
      brut[offset + 1] = Math.max(0, Math.min(255, g))
      brut[offset + 2] = Math.max(0, Math.min(255, b))
    }
  }

  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(largeur, 0)
  ihdr.writeUInt32BE(hauteur, 4)
  ihdr[8] = 8
  ihdr[9] = 2
  ihdr[10] = 0
  ihdr[11] = 0
  ihdr[12] = 0

  const signature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])
  const png = new Uint8Array(
    Buffer.concat([
      signature,
      blocPng("IHDR", ihdr),
      blocPng("IDAT", deflateSync(brut, { level: 6 })),
      blocPng("IEND", new Uint8Array(0)),
    ]),
  )
  cache.set(nom, png)
  return png
}
