import { normaliserToponyme } from "@/lib/lieux"

/**
 * Communes fictives de démonstration, positions publiques (centres officiels IGN / ISTAT).
 * Permet de projeter les communes de l'arbre d'exemple sur les contours France et Italie.
 */
export interface CommuneReference {
  nom: string
  codeDepartement: string
  latitude: number
  longitude: number
  alias?: readonly string[]
}

export const COMMUNES_CARTE: readonly CommuneReference[] = [
  { nom: "Aix-en-Provence", codeDepartement: "13", latitude: 43.5297, longitude: 5.4474 },
  { nom: "Angers", codeDepartement: "49", latitude: 47.4784, longitude: -0.5632 },
  { nom: "Beaune", codeDepartement: "21", latitude: 47.026, longitude: 4.84 },
  { nom: "Bordeaux", codeDepartement: "33", latitude: 44.8378, longitude: -0.5792 },
  { nom: "Brest", codeDepartement: "29", latitude: 48.3904, longitude: -4.4861 },
  { nom: "Cancale", codeDepartement: "35", latitude: 48.677, longitude: -1.862 },
  { nom: "Combourg", codeDepartement: "35", latitude: 48.4094, longitude: -1.7517 },
  { nom: "Dijon", codeDepartement: "21", latitude: 47.322, longitude: 5.0415 },
  { nom: "Dinan", codeDepartement: "22", latitude: 48.4555, longitude: -2.0504 },
  { nom: "Fiesole", codeDepartement: "IT-FI", latitude: 43.8069, longitude: 11.2939 },
  {
    nom: "Florence",
    codeDepartement: "IT-FI",
    latitude: 43.7696,
    longitude: 11.2558,
    alias: ["Firenze"],
  },
  { nom: "Fougères", codeDepartement: "35", latitude: 48.3524, longitude: -1.2026 },
  { nom: "Guérande", codeDepartement: "44", latitude: 47.3281, longitude: -2.4292 },
  { nom: "Libourne", codeDepartement: "33", latitude: 44.9144, longitude: -0.2415 },
  {
    nom: "Lucques",
    codeDepartement: "IT-LU",
    latitude: 43.8429,
    longitude: 10.5027,
    alias: ["Lucca"],
  },
  { nom: "Lyon", codeDepartement: "69", latitude: 45.764, longitude: 4.8357 },
  { nom: "Marseille", codeDepartement: "13", latitude: 43.2965, longitude: 5.3811 },
  { nom: "Montpellier", codeDepartement: "34", latitude: 43.6108, longitude: 3.8767 },
  { nom: "Nantes", codeDepartement: "44", latitude: 47.2184, longitude: -1.5536 },
  { nom: "Nuits-Saint-Georges", codeDepartement: "21", latitude: 47.1375, longitude: 4.9503 },
  { nom: "Paris", codeDepartement: "75", latitude: 48.8589, longitude: 2.347 },
  {
    nom: "Paris 5e",
    codeDepartement: "75",
    latitude: 48.8448,
    longitude: 2.3508,
    alias: ["Paris 5ème", "Paris 5eme"],
  },
  {
    nom: "Paris 11e",
    codeDepartement: "75",
    latitude: 48.8592,
    longitude: 2.3782,
    alias: ["Paris 11ème", "Paris 11eme"],
  },
  { nom: "Quimper", codeDepartement: "29", latitude: 47.996, longitude: -4.1024 },
  { nom: "Rennes", codeDepartement: "35", latitude: 48.1173, longitude: -1.6778 },
  { nom: "Saint-Émilion", codeDepartement: "33", latitude: 44.8944, longitude: -0.1558 },
  { nom: "Saint-Malo", codeDepartement: "35", latitude: 48.636, longitude: -1.988 },
  { nom: "Saint-Servan", codeDepartement: "35", latitude: 48.636, longitude: -1.988, alias: ["Saint-Servan-sur-Mer"] },
  { nom: "San Gimignano", codeDepartement: "IT-SI", latitude: 43.4677, longitude: 11.0435 },
  {
    nom: "Sienne",
    codeDepartement: "IT-SI",
    latitude: 43.3188,
    longitude: 11.3308,
    alias: ["Siena"],
  },
  { nom: "Toulouse", codeDepartement: "31", latitude: 43.6047, longitude: 1.4442 },
  { nom: "Vannes", codeDepartement: "56", latitude: 47.6582, longitude: -2.7608 },
  { nom: "Villeurbanne", codeDepartement: "69", latitude: 45.7719, longitude: 4.8902 },
  { nom: "Vitré", codeDepartement: "35", latitude: 48.1239, longitude: -1.2106 },
]

export interface CommuneResolue {
  cle: string
  nom: string
  codeDepartement: string
  latitude: number
  longitude: number
}

const PAR_CLE = new Map<string, CommuneReference>()

function indexer(cle: string, commune: CommuneReference) {
  const deja = PAR_CLE.get(cle)
  if (deja && deja !== commune) {
    throw new Error(`Deux communes portent la même forme : ${commune.nom}`)
  }
  PAR_CLE.set(cle, commune)
}

for (const commune of COMMUNES_CARTE) {
  indexer(normaliserToponyme(commune.nom), commune)
  for (const alias of commune.alias ?? []) indexer(normaliserToponyme(alias), commune)
}

export function communeParCle(cle: string): CommuneReference | undefined {
  return PAR_CLE.get(cle)
}

export function resoudreCommune(nom: string): CommuneResolue | undefined {
  const commune = PAR_CLE.get(normaliserToponyme(nom))
  if (!commune) return undefined
  return {
    cle: normaliserToponyme(commune.nom),
    nom: commune.nom,
    codeDepartement: commune.codeDepartement,
    latitude: commune.latitude,
    longitude: commune.longitude,
  }
}

export function nomCommuneDuLieu(lieu: string | undefined): string | undefined {
  if (!lieu?.trim()) return undefined
  const texte = lieu.trim()
  if (/^lieu\s*\?$/i.test(texte)) return undefined
  const parenthese = texte.lastIndexOf("(")
  if (parenthese === -1) return texte
  const avant = texte.slice(0, parenthese).trim()
  return avant || undefined
}
