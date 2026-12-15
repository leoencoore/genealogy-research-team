import { normaliserToponyme, codeDepartementParNom } from "@/lib/lieux"

export interface RegionItalie {
  code: string
  nom: string
  nomItalien: string
  alias?: readonly string[]
}

export interface ProvinceItalie {
  code: string
  nom: string
  nomItalien: string
  region: string
  alias?: readonly string[]
}

/** 20 régions, codes ISO 3166-2. Le nom affiché est le nom français. */
export const REGIONS_ITALIE: readonly RegionItalie[] = [
  { code: "IT-21", nom: "Piémont", nomItalien: "Piemonte" },
  { code: "IT-23", nom: "Vallée d'Aoste", nomItalien: "Valle d'Aosta", alias: ["Val d'Aoste", "Aoste", "Aosta", "Valle d'Aosta/Vallée d'Aoste"] },
  { code: "IT-25", nom: "Lombardie", nomItalien: "Lombardia" },
  { code: "IT-32", nom: "Trentin-Haut-Adige", nomItalien: "Trentino-Alto Adige", alias: ["Trentino-Alto Adige/Südtirol", "Südtirol", "Sudtirol", "Haut-Adige", "Tyrol du Sud"] },
  { code: "IT-34", nom: "Vénétie", nomItalien: "Veneto" },
  { code: "IT-36", nom: "Frioul-Vénétie Julienne", nomItalien: "Friuli-Venezia Giulia", alias: ["Frioul"] },
  { code: "IT-42", nom: "Ligurie", nomItalien: "Liguria" },
  { code: "IT-45", nom: "Émilie-Romagne", nomItalien: "Emilia-Romagna", alias: ["Emilie-Romagne"] },
  { code: "IT-52", nom: "Toscane", nomItalien: "Toscana" },
  { code: "IT-55", nom: "Ombrie", nomItalien: "Umbria" },
  { code: "IT-57", nom: "Marches", nomItalien: "Marche" },
  { code: "IT-62", nom: "Latium", nomItalien: "Lazio" },
  { code: "IT-65", nom: "Abruzzes", nomItalien: "Abruzzo" },
  { code: "IT-67", nom: "Molise", nomItalien: "Molise" },
  { code: "IT-72", nom: "Campanie", nomItalien: "Campania" },
  { code: "IT-75", nom: "Pouilles", nomItalien: "Puglia", alias: ["Apulie"] },
  { code: "IT-77", nom: "Basilicate", nomItalien: "Basilicata" },
  { code: "IT-78", nom: "Calabre", nomItalien: "Calabria" },
  { code: "IT-82", nom: "Sicile", nomItalien: "Sicilia" },
  { code: "IT-88", nom: "Sardaigne", nomItalien: "Sardegna" },
]

/**
 * Provinces et villes métropolitaines au 1er janvier 2026 (ISTAT).
 * Le code est `IT-` suivi du sigle officiel (ex. FI pour Florence). Le nom affiché est le nom français.
 */
export const PROVINCES_ITALIE: readonly ProvinceItalie[] = [
  { code: "IT-TO", nom: "Turin", nomItalien: "Torino", region: "IT-21" },
  { code: "IT-VC", nom: "Verceil", nomItalien: "Vercelli", region: "IT-21" },
  { code: "IT-NO", nom: "Novare", nomItalien: "Novara", region: "IT-21" },
  { code: "IT-CN", nom: "Coni", nomItalien: "Cuneo", region: "IT-21" },
  { code: "IT-AT", nom: "Asti", nomItalien: "Asti", region: "IT-21" },
  { code: "IT-AL", nom: "Alexandrie", nomItalien: "Alessandria", region: "IT-21" },
  { code: "IT-BI", nom: "Biella", nomItalien: "Biella", region: "IT-21" },
  { code: "IT-VB", nom: "Verbano-Cusio-Ossola", nomItalien: "Verbano-Cusio-Ossola", region: "IT-21" },
  { code: "IT-AO", nom: "Vallée d'Aoste", nomItalien: "Valle d'Aosta", region: "IT-23", alias: ["Val d'Aoste", "Aoste", "Aosta", "Valle d'Aosta/Vallée d'Aoste"] },
  { code: "IT-IM", nom: "Imperia", nomItalien: "Imperia", region: "IT-42" },
  { code: "IT-SV", nom: "Savone", nomItalien: "Savona", region: "IT-42" },
  { code: "IT-GE", nom: "Gênes", nomItalien: "Genova", region: "IT-42", alias: ["Genes"] },
  { code: "IT-SP", nom: "La Spezia", nomItalien: "La Spezia", region: "IT-42" },
  { code: "IT-VA", nom: "Varèse", nomItalien: "Varese", region: "IT-25" },
  { code: "IT-CO", nom: "Côme", nomItalien: "Como", region: "IT-25" },
  { code: "IT-SO", nom: "Sondrio", nomItalien: "Sondrio", region: "IT-25" },
  { code: "IT-MI", nom: "Milan", nomItalien: "Milano", region: "IT-25" },
  { code: "IT-BG", nom: "Bergame", nomItalien: "Bergamo", region: "IT-25" },
  { code: "IT-BS", nom: "Brescia", nomItalien: "Brescia", region: "IT-25" },
  { code: "IT-PV", nom: "Pavie", nomItalien: "Pavia", region: "IT-25" },
  { code: "IT-CR", nom: "Crémone", nomItalien: "Cremona", region: "IT-25" },
  { code: "IT-MN", nom: "Mantoue", nomItalien: "Mantova", region: "IT-25" },
  { code: "IT-LC", nom: "Lecco", nomItalien: "Lecco", region: "IT-25" },
  { code: "IT-LO", nom: "Lodi", nomItalien: "Lodi", region: "IT-25" },
  { code: "IT-MB", nom: "Monza et Brianza", nomItalien: "Monza e della Brianza", region: "IT-25", alias: ["Monza e Brianza", "Monza"] },
  { code: "IT-BZ", nom: "Bolzano", nomItalien: "Bolzano/Bozen", region: "IT-32", alias: ["Bozen", "Bolzano"] },
  { code: "IT-TN", nom: "Trente", nomItalien: "Trento", region: "IT-32" },
  { code: "IT-VR", nom: "Vérone", nomItalien: "Verona", region: "IT-34" },
  { code: "IT-VI", nom: "Vicence", nomItalien: "Vicenza", region: "IT-34" },
  { code: "IT-BL", nom: "Belluno", nomItalien: "Belluno", region: "IT-34" },
  { code: "IT-TV", nom: "Trévise", nomItalien: "Treviso", region: "IT-34" },
  { code: "IT-VE", nom: "Venise", nomItalien: "Venezia", region: "IT-34" },
  { code: "IT-PD", nom: "Padoue", nomItalien: "Padova", region: "IT-34" },
  { code: "IT-RO", nom: "Rovigo", nomItalien: "Rovigo", region: "IT-34" },
  { code: "IT-UD", nom: "Udine", nomItalien: "Udine", region: "IT-36" },
  { code: "IT-GO", nom: "Gorizia", nomItalien: "Gorizia", region: "IT-36", alias: ["Goritz"] },
  { code: "IT-TS", nom: "Trieste", nomItalien: "Trieste", region: "IT-36" },
  { code: "IT-PN", nom: "Pordenone", nomItalien: "Pordenone", region: "IT-36" },
  { code: "IT-PC", nom: "Plaisance", nomItalien: "Piacenza", region: "IT-45" },
  { code: "IT-PR", nom: "Parme", nomItalien: "Parma", region: "IT-45" },
  { code: "IT-RE", nom: "Reggio d'Émilie", nomItalien: "Reggio nell'Emilia", region: "IT-45", alias: ["Reggio Emilia", "Reggio d'Emilie"] },
  { code: "IT-MO", nom: "Modène", nomItalien: "Modena", region: "IT-45" },
  { code: "IT-BO", nom: "Bologne", nomItalien: "Bologna", region: "IT-45" },
  { code: "IT-FE", nom: "Ferrare", nomItalien: "Ferrara", region: "IT-45" },
  { code: "IT-RA", nom: "Ravenne", nomItalien: "Ravenna", region: "IT-45" },
  { code: "IT-FC", nom: "Forlì-Cesena", nomItalien: "Forlì-Cesena", region: "IT-45", alias: ["Forli-Cesena"] },
  { code: "IT-RN", nom: "Rimini", nomItalien: "Rimini", region: "IT-45" },
  { code: "IT-PU", nom: "Pesaro et Urbino", nomItalien: "Pesaro e Urbino", region: "IT-57" },
  { code: "IT-AN", nom: "Ancône", nomItalien: "Ancona", region: "IT-57" },
  { code: "IT-MC", nom: "Macerata", nomItalien: "Macerata", region: "IT-57" },
  { code: "IT-AP", nom: "Ascoli Piceno", nomItalien: "Ascoli Piceno", region: "IT-57" },
  { code: "IT-FM", nom: "Fermo", nomItalien: "Fermo", region: "IT-57" },
  { code: "IT-MS", nom: "Massa-Carrara", nomItalien: "Massa-Carrara", region: "IT-52", alias: ["Massa Carrara"] },
  { code: "IT-LU", nom: "Lucques", nomItalien: "Lucca", region: "IT-52" },
  { code: "IT-PT", nom: "Pistoia", nomItalien: "Pistoia", region: "IT-52" },
  { code: "IT-FI", nom: "Florence", nomItalien: "Firenze", region: "IT-52" },
  { code: "IT-LI", nom: "Livourne", nomItalien: "Livorno", region: "IT-52" },
  { code: "IT-PI", nom: "Pise", nomItalien: "Pisa", region: "IT-52" },
  { code: "IT-AR", nom: "Arezzo", nomItalien: "Arezzo", region: "IT-52" },
  { code: "IT-SI", nom: "Sienne", nomItalien: "Siena", region: "IT-52" },
  { code: "IT-GR", nom: "Grosseto", nomItalien: "Grosseto", region: "IT-52" },
  { code: "IT-PO", nom: "Prato", nomItalien: "Prato", region: "IT-52" },
  { code: "IT-PG", nom: "Pérouse", nomItalien: "Perugia", region: "IT-55" },
  { code: "IT-TR", nom: "Terni", nomItalien: "Terni", region: "IT-55" },
  { code: "IT-VT", nom: "Viterbe", nomItalien: "Viterbo", region: "IT-62" },
  { code: "IT-RI", nom: "Rieti", nomItalien: "Rieti", region: "IT-62" },
  { code: "IT-RM", nom: "Rome", nomItalien: "Roma", region: "IT-62" },
  { code: "IT-LT", nom: "Latina", nomItalien: "Latina", region: "IT-62" },
  { code: "IT-FR", nom: "Frosinone", nomItalien: "Frosinone", region: "IT-62" },
  { code: "IT-CE", nom: "Caserte", nomItalien: "Caserta", region: "IT-72" },
  { code: "IT-BN", nom: "Bénévent", nomItalien: "Benevento", region: "IT-72" },
  { code: "IT-NA", nom: "Naples", nomItalien: "Napoli", region: "IT-72" },
  { code: "IT-AV", nom: "Avellino", nomItalien: "Avellino", region: "IT-72" },
  { code: "IT-SA", nom: "Salerne", nomItalien: "Salerno", region: "IT-72" },
  { code: "IT-AQ", nom: "L'Aquila", nomItalien: "L'Aquila", region: "IT-65", alias: ["Aquila"] },
  { code: "IT-TE", nom: "Téramo", nomItalien: "Teramo", region: "IT-65" },
  { code: "IT-PE", nom: "Pescara", nomItalien: "Pescara", region: "IT-65" },
  { code: "IT-CH", nom: "Chieti", nomItalien: "Chieti", region: "IT-65" },
  { code: "IT-CB", nom: "Campobasso", nomItalien: "Campobasso", region: "IT-67" },
  { code: "IT-IS", nom: "Isernia", nomItalien: "Isernia", region: "IT-67" },
  { code: "IT-FG", nom: "Foggia", nomItalien: "Foggia", region: "IT-75" },
  { code: "IT-BA", nom: "Bari", nomItalien: "Bari", region: "IT-75" },
  { code: "IT-TA", nom: "Tarente", nomItalien: "Taranto", region: "IT-75" },
  { code: "IT-BR", nom: "Brindisi", nomItalien: "Brindisi", region: "IT-75" },
  { code: "IT-LE", nom: "Lecce", nomItalien: "Lecce", region: "IT-75" },
  { code: "IT-BT", nom: "Barletta-Andria-Trani", nomItalien: "Barletta-Andria-Trani", region: "IT-75" },
  { code: "IT-PZ", nom: "Potenza", nomItalien: "Potenza", region: "IT-77" },
  { code: "IT-MT", nom: "Matera", nomItalien: "Matera", region: "IT-77" },
  { code: "IT-CS", nom: "Cosenza", nomItalien: "Cosenza", region: "IT-78" },
  { code: "IT-CZ", nom: "Catanzaro", nomItalien: "Catanzaro", region: "IT-78" },
  { code: "IT-RC", nom: "Reggio de Calabre", nomItalien: "Reggio Calabria", region: "IT-78", alias: ["Reggio di Calabria"] },
  { code: "IT-KR", nom: "Crotone", nomItalien: "Crotone", region: "IT-78" },
  { code: "IT-VV", nom: "Vibo Valentia", nomItalien: "Vibo Valentia", region: "IT-78" },
  { code: "IT-TP", nom: "Trapani", nomItalien: "Trapani", region: "IT-82" },
  { code: "IT-PA", nom: "Palerme", nomItalien: "Palermo", region: "IT-82" },
  { code: "IT-ME", nom: "Messine", nomItalien: "Messina", region: "IT-82" },
  { code: "IT-AG", nom: "Agrigente", nomItalien: "Agrigento", region: "IT-82" },
  { code: "IT-CL", nom: "Caltanissetta", nomItalien: "Caltanissetta", region: "IT-82" },
  { code: "IT-EN", nom: "Enna", nomItalien: "Enna", region: "IT-82" },
  { code: "IT-CT", nom: "Catane", nomItalien: "Catania", region: "IT-82" },
  { code: "IT-RG", nom: "Raguse", nomItalien: "Ragusa", region: "IT-82" },
  { code: "IT-SR", nom: "Syracuse", nomItalien: "Siracusa", region: "IT-82" },
  { code: "IT-SS", nom: "Sassari", nomItalien: "Sassari", region: "IT-88" },
  { code: "IT-NU", nom: "Nuoro", nomItalien: "Nuoro", region: "IT-88" },
  { code: "IT-CA", nom: "Cagliari", nomItalien: "Cagliari", region: "IT-88" },
  { code: "IT-OR", nom: "Oristano", nomItalien: "Oristano", region: "IT-88" },
  { code: "IT-OT", nom: "Gallura Nord-Est Sardaigne", nomItalien: "Gallura Nord-Est Sardegna", region: "IT-88" },
  { code: "IT-OG", nom: "Ogliastra", nomItalien: "Ogliastra", region: "IT-88" },
  { code: "IT-VS", nom: "Medio Campidano", nomItalien: "Medio Campidano", region: "IT-88" },
  { code: "IT-CI", nom: "Sulcis Iglesiente", nomItalien: "Sulcis Iglesiente", region: "IT-88" },
]

const REGIONS_PAR_CODE = new Map(REGIONS_ITALIE.map((region) => [region.code, region]))
const PROVINCES_PAR_CODE = new Map(PROVINCES_ITALIE.map((province) => [province.code, province]))
const REGION_PAR_NOM = new Map<string, RegionItalie>()
const PROVINCE_PAR_NOM = new Map<string, ProvinceItalie>()
const PROVINCES_PAR_REGION = new Map<string, string[]>()

function indexerNom<T extends { code: string }>(
  table: Map<string, T>,
  nom: string,
  zone: T,
) {
  const cle = normaliserToponyme(nom)
  if (!cle) return
  const francaise = codeDepartementParNom(nom)
  if (francaise) {
    throw new Error(`Le nom italien ${nom} est déjà un département français (${francaise})`)
  }
  const deja = table.get(cle)
  if (deja && deja.code !== zone.code) {
    throw new Error(`Deux zones italiennes portent la même forme : ${nom}`)
  }
  table.set(cle, zone)
}

for (const region of REGIONS_ITALIE) {
  indexerNom(REGION_PAR_NOM, region.nom, region)
  indexerNom(REGION_PAR_NOM, region.nomItalien, region)
  for (const alias of region.alias ?? []) indexerNom(REGION_PAR_NOM, alias, region)
}

for (const province of PROVINCES_ITALIE) {
  if (!REGIONS_PAR_CODE.has(province.region)) {
    throw new Error(`Province ${province.code} sans région ${province.region}`)
  }
  indexerNom(PROVINCE_PAR_NOM, province.nom, province)
  indexerNom(PROVINCE_PAR_NOM, province.nomItalien, province)
  for (const alias of province.alias ?? []) indexerNom(PROVINCE_PAR_NOM, alias, province)
  const liste = PROVINCES_PAR_REGION.get(province.region) ?? []
  liste.push(province.code)
  PROVINCES_PAR_REGION.set(province.region, liste)
}

export function regionItalieParCode(code: string): RegionItalie | undefined {
  return REGIONS_PAR_CODE.get(code)
}

export function provinceParCode(code: string): ProvinceItalie | undefined {
  return PROVINCES_PAR_CODE.get(code)
}

export function regionItalieParNom(nom: string): RegionItalie | undefined {
  return REGION_PAR_NOM.get(normaliserToponyme(nom))
}

export function provinceParNom(nom: string): ProvinceItalie | undefined {
  return PROVINCE_PAR_NOM.get(normaliserToponyme(nom))
}

export function regionDeLaProvince(code: string): RegionItalie | undefined {
  const province = PROVINCES_PAR_CODE.get(code)
  return province ? REGIONS_PAR_CODE.get(province.region) : undefined
}

export function provincesDeLaRegion(code: string): readonly string[] {
  return PROVINCES_PAR_REGION.get(code) ?? []
}

/** Le texte désigne l'Italie, déjà ou non normalisé. */
export function indiqueItalie(texte: string): boolean {
  const cle = normaliserToponyme(texte)
  return cle.includes("italie") || cle.includes("italia") || cle.includes("italy")
}
