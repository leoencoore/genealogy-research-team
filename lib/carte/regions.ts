export interface RegionFrance {
  code: string
  nom: string
  departements: readonly string[]
}

/** 13 régions métropolitaines, codes INSEE du COG 2018, et leurs départements. */
export const REGIONS: readonly RegionFrance[] = [
  { code: "11", nom: "Île-de-France", departements: ["75", "77", "78", "91", "92", "93", "94", "95"] },
  { code: "24", nom: "Centre-Val de Loire", departements: ["18", "28", "36", "37", "41", "45"] },
  { code: "27", nom: "Bourgogne-Franche-Comté", departements: ["21", "25", "39", "58", "70", "71", "89", "90"] },
  { code: "28", nom: "Normandie", departements: ["14", "27", "50", "61", "76"] },
  { code: "32", nom: "Hauts-de-France", departements: ["02", "59", "60", "62", "80"] },
  { code: "44", nom: "Grand Est", departements: ["08", "10", "51", "52", "54", "55", "57", "67", "68", "88"] },
  { code: "52", nom: "Pays de la Loire", departements: ["44", "49", "53", "72", "85"] },
  { code: "53", nom: "Bretagne", departements: ["22", "29", "35", "56"] },
  {
    code: "75",
    nom: "Nouvelle-Aquitaine",
    departements: ["16", "17", "19", "23", "24", "33", "40", "47", "64", "79", "86", "87"],
  },
  {
    code: "76",
    nom: "Occitanie",
    departements: ["09", "11", "12", "30", "31", "32", "34", "46", "48", "65", "66", "81", "82"],
  },
  {
    code: "84",
    nom: "Auvergne-Rhône-Alpes",
    departements: ["01", "03", "07", "15", "26", "38", "42", "43", "63", "69", "73", "74"],
  },
  { code: "93", nom: "Provence-Alpes-Côte d'Azur", departements: ["04", "05", "06", "13", "83", "84"] },
  { code: "94", nom: "Corse", departements: ["2A", "2B"] },
]

const PAR_CODE = new Map(REGIONS.map((region) => [region.code, region]))
const PAR_DEPARTEMENT = new Map<string, RegionFrance>()
for (const region of REGIONS) {
  for (const code of region.departements) {
    if (PAR_DEPARTEMENT.has(code)) throw new Error(`Département ${code} dans deux régions`)
    PAR_DEPARTEMENT.set(code, region)
  }
}

export function regionDuDepartement(code: string): RegionFrance | undefined {
  return PAR_DEPARTEMENT.get(code)
}

export function regionParCode(code: string): RegionFrance | undefined {
  return PAR_CODE.get(code)
}
