import type { Arbre } from "@/lib/types"

interface Departement {
  nom: string
  /** Forme après « Archives », par exemple « d'Ille-et-Vilaine ». */
  archives: string
}

export const DEPARTEMENTS: Record<string, Departement> = {
  "01": { nom: "Ain", archives: "de l'Ain" },
  "02": { nom: "Aisne", archives: "de l'Aisne" },
  "03": { nom: "Allier", archives: "de l'Allier" },
  "04": { nom: "Alpes-de-Haute-Provence", archives: "des Alpes-de-Haute-Provence" },
  "05": { nom: "Hautes-Alpes", archives: "des Hautes-Alpes" },
  "06": { nom: "Alpes-Maritimes", archives: "des Alpes-Maritimes" },
  "07": { nom: "Ardèche", archives: "de l'Ardèche" },
  "08": { nom: "Ardennes", archives: "des Ardennes" },
  "09": { nom: "Ariège", archives: "de l'Ariège" },
  "10": { nom: "Aube", archives: "de l'Aube" },
  "11": { nom: "Aude", archives: "de l'Aude" },
  "12": { nom: "Aveyron", archives: "de l'Aveyron" },
  "13": { nom: "Bouches-du-Rhône", archives: "des Bouches-du-Rhône" },
  "14": { nom: "Calvados", archives: "du Calvados" },
  "15": { nom: "Cantal", archives: "du Cantal" },
  "16": { nom: "Charente", archives: "de la Charente" },
  "17": { nom: "Charente-Maritime", archives: "de la Charente-Maritime" },
  "18": { nom: "Cher", archives: "du Cher" },
  "19": { nom: "Corrèze", archives: "de la Corrèze" },
  "2A": { nom: "Corse-du-Sud", archives: "de la Corse-du-Sud" },
  "2B": { nom: "Haute-Corse", archives: "de la Haute-Corse" },
  "21": { nom: "Côte-d'Or", archives: "de la Côte-d'Or" },
  "22": { nom: "Côtes-d'Armor", archives: "des Côtes-d'Armor" },
  "23": { nom: "Creuse", archives: "de la Creuse" },
  "24": { nom: "Dordogne", archives: "de la Dordogne" },
  "25": { nom: "Doubs", archives: "du Doubs" },
  "26": { nom: "Drôme", archives: "de la Drôme" },
  "27": { nom: "Eure", archives: "de l'Eure" },
  "28": { nom: "Eure-et-Loir", archives: "d'Eure-et-Loir" },
  "29": { nom: "Finistère", archives: "du Finistère" },
  "30": { nom: "Gard", archives: "du Gard" },
  "31": { nom: "Haute-Garonne", archives: "de la Haute-Garonne" },
  "32": { nom: "Gers", archives: "du Gers" },
  "33": { nom: "Gironde", archives: "de la Gironde" },
  "34": { nom: "Hérault", archives: "de l'Hérault" },
  "35": { nom: "Ille-et-Vilaine", archives: "d'Ille-et-Vilaine" },
  "36": { nom: "Indre", archives: "de l'Indre" },
  "37": { nom: "Indre-et-Loire", archives: "d'Indre-et-Loire" },
  "38": { nom: "Isère", archives: "de l'Isère" },
  "39": { nom: "Jura", archives: "du Jura" },
  "40": { nom: "Landes", archives: "des Landes" },
  "41": { nom: "Loir-et-Cher", archives: "de Loir-et-Cher" },
  "42": { nom: "Loire", archives: "de la Loire" },
  "43": { nom: "Haute-Loire", archives: "de la Haute-Loire" },
  "44": { nom: "Loire-Atlantique", archives: "de la Loire-Atlantique" },
  "45": { nom: "Loiret", archives: "du Loiret" },
  "46": { nom: "Lot", archives: "du Lot" },
  "47": { nom: "Lot-et-Garonne", archives: "de Lot-et-Garonne" },
  "48": { nom: "Lozère", archives: "de la Lozère" },
  "49": { nom: "Maine-et-Loire", archives: "de Maine-et-Loire" },
  "50": { nom: "Manche", archives: "de la Manche" },
  "51": { nom: "Marne", archives: "de la Marne" },
  "52": { nom: "Haute-Marne", archives: "de la Haute-Marne" },
  "53": { nom: "Mayenne", archives: "de la Mayenne" },
  "54": { nom: "Meurthe-et-Moselle", archives: "de Meurthe-et-Moselle" },
  "55": { nom: "Meuse", archives: "de la Meuse" },
  "56": { nom: "Morbihan", archives: "du Morbihan" },
  "57": { nom: "Moselle", archives: "de la Moselle" },
  "58": { nom: "Nièvre", archives: "de la Nièvre" },
  "59": { nom: "Nord", archives: "du Nord" },
  "60": { nom: "Oise", archives: "de l'Oise" },
  "61": { nom: "Orne", archives: "de l'Orne" },
  "62": { nom: "Pas-de-Calais", archives: "du Pas-de-Calais" },
  "63": { nom: "Puy-de-Dôme", archives: "du Puy-de-Dôme" },
  "64": { nom: "Pyrénées-Atlantiques", archives: "des Pyrénées-Atlantiques" },
  "65": { nom: "Hautes-Pyrénées", archives: "des Hautes-Pyrénées" },
  "66": { nom: "Pyrénées-Orientales", archives: "des Pyrénées-Orientales" },
  "67": { nom: "Bas-Rhin", archives: "du Bas-Rhin" },
  "68": { nom: "Haut-Rhin", archives: "du Haut-Rhin" },
  "69": { nom: "Rhône", archives: "du Rhône" },
  "70": { nom: "Haute-Saône", archives: "de la Haute-Saône" },
  "71": { nom: "Saône-et-Loire", archives: "de Saône-et-Loire" },
  "72": { nom: "Sarthe", archives: "de la Sarthe" },
  "73": { nom: "Savoie", archives: "de la Savoie" },
  "74": { nom: "Haute-Savoie", archives: "de la Haute-Savoie" },
  "75": { nom: "Paris", archives: "de Paris" },
  "76": { nom: "Seine-Maritime", archives: "de la Seine-Maritime" },
  "77": { nom: "Seine-et-Marne", archives: "de Seine-et-Marne" },
  "78": { nom: "Yvelines", archives: "des Yvelines" },
  "79": { nom: "Deux-Sèvres", archives: "des Deux-Sèvres" },
  "80": { nom: "Somme", archives: "de la Somme" },
  "81": { nom: "Tarn", archives: "du Tarn" },
  "82": { nom: "Tarn-et-Garonne", archives: "de Tarn-et-Garonne" },
  "83": { nom: "Var", archives: "du Var" },
  "84": { nom: "Vaucluse", archives: "de Vaucluse" },
  "85": { nom: "Vendée", archives: "de la Vendée" },
  "86": { nom: "Vienne", archives: "de la Vienne" },
  "87": { nom: "Haute-Vienne", archives: "de la Haute-Vienne" },
  "88": { nom: "Vosges", archives: "des Vosges" },
  "89": { nom: "Yonne", archives: "de l'Yonne" },
  "90": { nom: "Territoire de Belfort", archives: "du Territoire de Belfort" },
  "91": { nom: "Essonne", archives: "de l'Essonne" },
  "92": { nom: "Hauts-de-Seine", archives: "des Hauts-de-Seine" },
  "93": { nom: "Seine-Saint-Denis", archives: "de la Seine-Saint-Denis" },
  "94": { nom: "Val-de-Marne", archives: "du Val-de-Marne" },
  "95": { nom: "Val-d'Oise", archives: "du Val-d'Oise" },
}

/** Départements de référence pour les communes de l'arbre d'exemple lorsqu'elles sont citées sans code. */
const COMMUNES_SOURCEES: Record<string, string> = {
  Angers: "49",
  Beaune: "21",
  Bordeaux: "33",
  Cancale: "35",
  Combourg: "35",
  Dijon: "21",
  Dinan: "22",
  Fougères: "35",
  Guérande: "44",
  Libourne: "33",
  Lyon: "69",
  Nantes: "44",
  "Nuits-Saint-Georges": "21",
  "Paris 5e": "75",
  Rennes: "35",
  "Saint-Émilion": "33",
  "Saint-Malo": "35",
  "Saint-Servan": "35",
  Toulouse: "31",
  Villeurbanne: "69",
  Vitré: "35",
}

/**
 * Casse, accents, ligatures, tirets et apostrophes retirés, pour comparer
 * « Val-d'Oise », « val d’Oise » et « VAL DOISE ».
 */
export function normaliserToponyme(texte: string): string {
  return texte
    .replace(/Œ/g, "oe")
    .replace(/œ/g, "oe")
    .replace(/Æ/g, "ae")
    .replace(/æ/g, "ae")
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/['’‘ʼ´`]/g, "")
    .replace(/[‐‑‒–—−-]/g, "")
    .replace(/[^a-z0-9]/g, "")
}

const DEPARTEMENTS_PAR_NOM = new Map<string, string>()
for (const [code, departement] of Object.entries(DEPARTEMENTS)) {
  const cle = normaliserToponyme(departement.nom)
  if (DEPARTEMENTS_PAR_NOM.has(cle)) {
    throw new Error(`Deux départements portent la même forme : ${departement.nom}`)
  }
  DEPARTEMENTS_PAR_NOM.set(cle, code)
}

const COMMUNES_PAR_CLE = new Map<string, string>(
  Object.entries(COMMUNES_SOURCEES).map(([nom, code]) => [normaliserToponyme(nom), code]),
)

export function codeDepartementParNom(nom: string): string | undefined {
  return DEPARTEMENTS_PAR_NOM.get(normaliserToponyme(nom))
}

export function codeCommuneSourcee(nom: string): string | undefined {
  if (/^paris\d+e?$/i.test(normaliserToponyme(nom))) return "75"
  return COMMUNES_PAR_CLE.get(normaliserToponyme(nom))
}

const NOMS_DEPARTEMENTS = new Set(Object.values(DEPARTEMENTS).map((departement) => departement.nom))

const LIEU_AVEC_CODE = /^(.+?)\s*\((\d{2}|2A|2B)\)$/
const COMMUNE_AVEC_CODE = /(\p{Lu}[\p{L}'’]*(?:-[\p{L}'’]+)*)\s*\((\d{2}|2A|2B)\)/gu
const LIEU_INCONNU = /^lieu\s*\?$/i
const CITATION = /(«[^»]*»)/

export function nomDepartement(code: string): string | undefined {
  return DEPARTEMENTS[code]?.nom
}

export function archivesDe(code: string): string | undefined {
  const departement = DEPARTEMENTS[code]
  return departement ? `Archives ${departement.archives}` : undefined
}

function lieuxDe(arbre: Arbre): string[] {
  const lieux: string[] = []
  for (const personne of arbre.personnes) {
    if (personne.naissance?.lieu) lieux.push(personne.naissance.lieu)
    if (personne.deces?.lieu) lieux.push(personne.deces.lieu)
  }
  for (const union of arbre.unions) {
    if (union.lieu) lieux.push(union.lieu)
    if (union.divorce?.lieu) lieux.push(union.divorce.lieu)
  }
  return lieux
}

export function departementsConnus(arbre?: Arbre): Map<string, string> {
  const connus = new Map(Object.entries(COMMUNES_SOURCEES))
  const ambigus = new Set<string>()
  if (!arbre) return connus
  for (const lieu of lieuxDe(arbre)) {
    const trouve = lieu.match(LIEU_AVEC_CODE)
    if (!trouve || !DEPARTEMENTS[trouve[2]]) continue
    const commune = trouve[1].trim()
    const deja = connus.get(commune)
    if (deja && deja !== trouve[2]) ambigus.add(commune)
    connus.set(commune, trouve[2])
  }
  for (const commune of ambigus) connus.delete(commune)
  return connus
}

function echapper(texte: string): string {
  return texte.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
}

function annoter(texte: string, connus: Map<string, string>): string {
  texte = texte.replace(COMMUNE_AVEC_CODE, (tout, commune: string, code: string) => {
    const nom = nomDepartement(code)
    return nom ? `${commune} (${nom})` : tout
  })
  const communes = [...connus.keys()].sort((a, b) => b.length - a.length).map(echapper)
  if (communes.length === 0) return texte
  const motif = new RegExp(String.raw`(?<![\p{L}'’-])(${communes.join("|")})(?![\p{L}'’-])(?!\s*\()`, "gu")
  return texte
    .replace(motif, (commune: string) => {
      if (/^Paris\s+\d+e\b/i.test(commune)) return commune
      const nom = nomDepartement(connus.get(commune) ?? "")
      return nom ? `${commune} (${nom})` : commune
    })
    .replace(/\(([^()]*) \(([^()]+)\)\)/g, (tout, avant: string, nom: string) =>
      NOMS_DEPARTEMENTS.has(nom) ? `(${avant}, ${nom})` : tout,
    )
    .replace(/(\(([^()]+)\)) (\d{4})(?=[,;.)]|$)/g, (tout, parenthese: string, nom: string, annee: string) =>
      NOMS_DEPARTEMENTS.has(nom) ? `${parenthese}, ${annee}` : tout,
    )
}

export function avecDepartements(texte: string, connus: Map<string, string> = departementsConnus()): string {
  return texte
    .split(CITATION)
    .map((morceau) => (CITATION.test(morceau) ? morceau : annoter(morceau, connus)))
    .join("")
}

export function lieuClair(lieu: string | undefined, connus: Map<string, string> = departementsConnus()): string | undefined {
  if (!lieu || LIEU_INCONNU.test(lieu.trim())) return undefined
  return avecDepartements(lieu.trim(), connus)
}

export function departementDe(lieu: string | undefined): string | undefined {
  if (!lieu || LIEU_INCONNU.test(lieu.trim())) return undefined
  const t = lieu.trim()
  const avecCode = t.match(LIEU_AVEC_CODE)
  if (avecCode && DEPARTEMENTS[avecCode[2]]) return avecCode[2]
  const avantParen = t.split(/\s*\(/)[0]?.trim() ?? t
  return codeCommuneSourcee(avantParen) ?? codeDepartementParNom(avantParen)
}

export function lieuCourt(lieu: string | undefined): string {
  if (!lieu || LIEU_INCONNU.test(lieu.trim())) return ""
  return lieu.trim().replace(/\s*\((\d{2}|2A|2B)\)$/, "")
}

export function lieuxSansDepartement(arbre: Arbre): string[] {
  const connus = departementsConnus(arbre)
  const restes = new Set<string>()
  for (const lieu of lieuxDe(arbre)) {
    const clair = lieuClair(lieu, connus)
    if (clair && clair === lieu && !/^Paris\s+\d+e\b/i.test(clair)) restes.add(lieu)
  }
  return [...restes].sort()
}
