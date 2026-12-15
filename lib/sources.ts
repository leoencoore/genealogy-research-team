import { archivesDe, avecDepartements } from "@/lib/lieux"
import { nomImageSur } from "@/lib/nom-image"
import type { Source, SourceStructuree } from "@/lib/types"

export interface LienSource {
  url: string
  libelle: string
}

export interface SourceAffichee {
  texte: string
  liens: LienSource[]
  type?: "etat-civil" | "paroissial" | "matricule" | "insee" | "mention" | "autre"
  depot?: string
  cote?: string
  vue?: number
  image?: string
}

export interface SourceClaire {
  texte: string
  liens: LienSource[]
}

const URL_SOURCE = /\s*[(\[]\s*(https?:\/\/[^\s<>«»"()\[\]]+?)\s*[)\]]|[\s,;:]*(https?:\/\/[^\s<>«»"]+?)(?=[.,;:)\]]?(?:\s|$))/g

function libelleLien(texte: string): string {
  const vues = [...texte.matchAll(/\bvues?\s+(\d+)/g)]
  return vues.length ? `voir la vue ${vues[vues.length - 1][1]}` : "voir le document"
}

const COMMUNE = String.raw`\p{Lu}[\p{L}'’]*(?:-[\p{L}'’]+)*`

function majuscule(texte: string): string {
  return texte.charAt(0).toUpperCase() + texte.slice(1)
}

/**
 * Réécrit une référence de source en français courant, sans rien y ajouter :
 * « acte de naissance Fougères 1869 n° 204, AD35 10 NUM 35115 vue 52 » devient
 * « Acte de naissance n° 204, Fougères (Ille-et-Vilaine), 1869, Archives d'Ille-et-Vilaine, registre 10 NUM 35115, vue 52 ».
 */
export function sourceClaire(source: string, connus?: Map<string, string>): SourceClaire {
  let texte = source.trim()
  const urls: string[] = []
  texte = texte
    .replace(URL_SOURCE, (_tout, entreParentheses?: string, seule?: string) => {
      urls.push((entreParentheses ?? seule) as string)
      return ""
    })
    .trim()
  const liens: LienSource[] = urls.map((url) => ({ url, libelle: libelleLien(texte) }))

  const insee = texte.match(/index INSEE(?: des décès)?, matchID ([\w-]+)(?:, (acte n° \d+))?/)
  if (insee) {
    liens.push({ url: `https://deces.matchid.io/id/${insee[1]}`, libelle: "voir la fiche INSEE" })
    texte = texte.replace(
      insee[0],
      ["fichier des décès de l'INSEE", insee[2]].filter(Boolean).join(", "),
    )
  }

  texte = texte.replace(
    new RegExp(String.raw`(acte de (?:naissance|mariage|décès)) (${COMMUNE}) n° (\d+) du (\d{2}/\d{2}/\d{4})`, "u"),
    "$1 n° $3, $2, $4",
  )
  texte = texte.replace(
    new RegExp(String.raw`(acte de (?:naissance|mariage|décès)) (${COMMUNE}) n° (\d+)`, "u"),
    "$1 n° $3, $2",
  )
  texte = texte.replace(
    new RegExp(String.raw`(${COMMUNE}) (\d{4}) n° (\d+)`, "u"),
    "n° $3, $1, $2",
  )

  texte = texte.replace(
    new RegExp(String.raw`fiche matricule (AD\S+ .+? vue \d+), classe (\d{4}) n° (\d+) (${COMMUNE})`, "u"),
    "fiche matricule, classe $2 n° $3, $4, $1",
  )

  texte = texte.replace(
    /,?\s*AD(\d{2}|2A|2B)\s+(?:cote\s+)?(.+?)(?:\s+vue\s+(\d+))?(?=[,;)]|$)/,
    (tout, code: string, cote: string, vue?: string) => {
      const archives = archivesDe(code)
      if (!archives) return tout
      return `, ${archives}, registre ${cote.trim()}${vue ? `, vue ${vue}` : ""}`
    },
  )

  texte = texte.replace(
    /tables décennales des naissances (\d{4}-\d{4}) des Archives de Paris, (\d+e) arrondissement, cote (.+)$/,
    "tables décennales des naissances $1, Paris $2 arrondissement, Archives de Paris, registre $3",
  )
  texte = texte.replace(/, cote /g, ", registre ")
  texte = texte.replace(/\s*\(([^()]*), délivrée le ([^()]*)\)/, ", $1, délivrée le $2")

  return { texte: majuscule(avecDepartements(texte, connus)), liens }
}

function urlHttp(valeur?: string): string | null {
  if (!valeur) return null
  let url: URL
  try {
    url = new URL(valeur.trim())
  } catch {
    return null
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") return null
  if (url.username || url.password) return null
  return url.href
}

function vueEntiere(vue?: number): number | null {
  if (typeof vue !== "number" || !Number.isInteger(vue) || vue < 1 || vue > 9999) return null
  return vue
}

function libellePour(texte: string, vue: number | null): string {
  if (vue != null) return `voir la vue ${vue}`
  return libelleLien(texte)
}

export function preparerSource(source: Source, connus?: Map<string, string>): SourceAffichee {
  const claire = typeof source === "string" ? sourceClaire(source, connus) : preparerObjet(source, connus)
  const { type, annee: _annee, ...reperes } = metadonneesSource(claire)
  return { ...claire, ...reperes, type: categorieArchive(type) }
}

function preparerObjet(source: SourceStructuree, connus?: Map<string, string>): SourceAffichee {
  const claire = sourceClaire(source.texte, connus)
  const liens = claire.liens.map((lien) => ({ ...lien }))
  const url = urlHttp(source.url)
  const vue = vueEntiere(source.vue)
  if (url) {
    const libelle = libellePour(claire.texte, vue)
    const index = liens.findIndex((lien) => lien.url === url)
    if (index >= 0) liens[index] = { url, libelle }
    else liens.push({ url, libelle })
  } else if (vue != null) {
    for (const lien of liens) {
      if (lien.libelle !== "voir la fiche INSEE") lien.libelle = `voir la vue ${vue}`
    }
  }
  const image = nomImageSur(source.image)
  return { texte: claire.texte, liens, ...(image && { image }), ...(vue != null && { vue }) }
}

export interface MetadonneesSource {
  type: string
  annee?: number
  cote?: string
  vue?: number
  depot?: string
}

const TYPES_SOURCE: [RegExp, string][] = [
  [/\b(?:paroissia|bapt[eê]me|s[eé]pulture|inhumation)/i, "Registre paroissial"],
  [/[eé]tat[- ]civil|atto di nascita|indice decennale/i, "État civil"],
  [/^tables?\b/i, "Table"],
  [/^fiche matricule\b/i, "Fiche matricule"],
  [/^mentions? marginales?\b/i, "Mention marginale"],
  [/^r[eé]ponse\b/i, "Correspondance"],
  [/\bINSEE\b/i, "INSEE"],
  [/\b(?:acte|extrait d['’]acte|copie int[eé]grale de l['’]acte) de naissance\b/i, "Naissance"],
  [/\b(?:acte|copie int[eé]grale de l['’]acte) de mariage\b/i, "Mariage"],
  [/\bacte de d[eé]c[eè]s\b/i, "Décès"],
]

function categorieArchive(type: string): SourceAffichee["type"] {
  switch (type) {
    case "Registre paroissial": return "paroissial"
    case "Naissance":
    case "Mariage":
    case "Décès":
    case "Table":
    case "État civil": return "etat-civil"
    case "Mention marginale": return "mention"
    case "Fiche matricule": return "matricule"
    case "INSEE": return "insee"
    default: return "autre"
  }
}

export function metadonneesSource(source: SourceAffichee): MetadonneesSource {
  const { texte } = source
  const type = TYPES_SOURCE.find(([motif]) => motif.test(texte))?.[1] ?? "Autre"
  const depot =
    texte.match(/\bArchives (?:de |du |des |d['’])[^,;)]+/i)?.[0].trim() ??
    (texte.includes("Portale Antenati") ? "Portale Antenati (Italie)" : undefined) ??
    (type === "INSEE" ? "INSEE" : undefined)
  const cote = texte.match(/\b(?:registre|cote)\s+([^,;)]+?)(?=\s+vue\b|[,;)]|$)/i)?.[1].trim()
  const vue = source.vue ?? vueEntiere(Number(texte.match(/\bvue\s+(\d+)\b/i)?.[1]))
  const avantCote = texte.split(/\b(?:registre|cote|vue|délivrée|vérifié)\b/i)[0].replace(/n°\s*\d+/g, "")
  const annees = [...avantCote.matchAll(/\b(?:1\d{3}|20\d{2})\b/g)]
  return {
    type,
    ...(annees.length === 1 && { annee: Number(annees[0][0]) }),
    ...(depot && { depot }),
    ...(cote && { cote }),
    ...(vue && { vue }),
  }
}

export function sourcesUniques(sources: Source[]): Source[] {
  const vues = new Set<string>()
  const resultat: Source[] = []
  for (const source of sources) {
    const brut = typeof source === "string" ? source : source.texte
    const texte = brut.trim()
    if (!texte || vues.has(texte)) continue
    vues.add(texte)
    resultat.push(typeof source === "string" ? texte : { ...source, texte })
  }
  return resultat
}
