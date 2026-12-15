export const CATEGORIES = [
  { id: "terre", libelle: "Terre, mer et récoltes", couleur: "#6c7a49" },
  { id: "artisanat", libelle: "Artisanat et construction", couleur: "#a15838" },
  { id: "textile", libelle: "Textile et habillement", couleur: "#8a5a6d" },
  { id: "industrie", libelle: "Industrie et carrières", couleur: "#4e6478" },
  { id: "transport", libelle: "Transport et postes", couleur: "#9f7833" },
  { id: "commerce", libelle: "Commerce et alimentation", couleur: "#8b6b3f" },
  { id: "maison", libelle: "Maison et vie domestique", couleur: "#786c5c" },
  { id: "cadres", libelle: "Études, santé et création", couleur: "#3d6a5e" },
] as const

export type IdCategorie = (typeof CATEGORIES)[number]["id"]

export interface EntreeMetier {
  canonique: string
  categorie: IdCategorie
  motifs: readonly string[]
}

export const VERSION_DICTIONNAIRE = 1

export const ENTREES: readonly EntreeMetier[] = [
  {
    canonique: "Cultivateur",
    categorie: "terre",
    motifs: ["cultivateur", "cultivatrice", "agriculteur", "agricultrice", "proprietaire cultivateur", "proprietaire"],
  },
  {
    canonique: "Laboureur",
    categorie: "terre",
    motifs: ["laboureur", "fermier", "fermiere"],
  },
  {
    canonique: "Vigneron",
    categorie: "terre",
    motifs: ["vigneron", "vigneronne"],
  },
  {
    canonique: "Journalier",
    categorie: "terre",
    motifs: ["journalier", "journaliere", "ouvrier agricole", "manouvrier"],
  },
  {
    canonique: "Marin pêcheur",
    categorie: "terre",
    motifs: ["marin pecheur", "marin", "pecheur"],
  },
  {
    canonique: "Paludier",
    categorie: "terre",
    motifs: ["paludier", "paludiere", "saunier"],
  },
  {
    canonique: "Menuisier",
    categorie: "artisanat",
    motifs: ["maitre menuisier", "menuisier", "ebeniste"],
  },
  {
    canonique: "Charpentier",
    categorie: "artisanat",
    motifs: ["charpentier de marine", "charpentier"],
  },
  {
    canonique: "Tailleur de pierre",
    categorie: "artisanat",
    motifs: ["tailleur de pierre", "macon", "peintre en batiment", "peintre"],
  },
  {
    canonique: "Tonnelier",
    categorie: "artisanat",
    motifs: ["maitre tonnelier", "tonnelier"],
  },
  {
    canonique: "Forgeron",
    categorie: "artisanat",
    motifs: ["marechal ferrant", "forgeron", "serrurier"],
  },
  {
    canonique: "Cordonnier",
    categorie: "artisanat",
    motifs: ["cordonnier", "savetier", "bourrelier"],
  },
  {
    canonique: "Couturière",
    categorie: "textile",
    motifs: ["couturiere", "tailleur d habits", "tailleur"],
  },
  {
    canonique: "Lingère",
    categorie: "textile",
    motifs: ["lingere", "repasseuse", "blanchisseuse"],
  },
  {
    canonique: "Modiste",
    categorie: "textile",
    motifs: ["modiste", "chapeliere", "chapelier"],
  },
  {
    canonique: "Tisserand",
    categorie: "textile",
    motifs: ["ouvriere en soie", "ouvrier en soie", "tisserande", "tisserand", "fileuse"],
  },
  {
    canonique: "Carrier",
    categorie: "industrie",
    motifs: ["carrier", "mineur"],
  },
  {
    canonique: "Ouvrier d'atelier",
    categorie: "industrie",
    motifs: ["ajusteur", "electricien", "imprimeur", "mecanicien", "ouvrier"],
  },
  {
    canonique: "Facteur",
    categorie: "transport",
    motifs: ["facteur rural des postes", "facteur rural", "facteur", "postier"],
  },
  {
    canonique: "Chauffeur",
    categorie: "transport",
    motifs: ["chauffeur", "cocher", "voiturier", "charretier", "cheminot"],
  },
  {
    canonique: "Boulanger",
    categorie: "commerce",
    motifs: ["boulanger", "boulangere", "epicier", "epiciere", "marchand", "commercant"],
  },
  {
    canonique: "Cabaretier",
    categorie: "commerce",
    motifs: ["cabaretier", "cabaretiere", "aubergiste", "cafetier"],
  },
  {
    canonique: "Comptable",
    categorie: "commerce",
    motifs: ["comptable", "employe de commerce", "employe de bureau", "employe"],
  },
  {
    canonique: "Ménagère",
    categorie: "maison",
    motifs: ["menagere", "sans profession", "domestique", "servante", "retraite", "retraitee", "rentier", "rentiere"],
  },
  {
    canonique: "Architecte",
    categorie: "cadres",
    motifs: ["architecte urbaniste", "architecte"],
  },
  {
    canonique: "Ingénieur",
    categorie: "cadres",
    motifs: ["ingenieure agronome", "ingenieur agronome", "ingenieure", "ingenieur"],
  },
  {
    canonique: "Enseignant",
    categorie: "cadres",
    motifs: [
      "professeure de lettres classiques",
      "professeur de lettres classiques",
      "professeure",
      "professeur",
      "institutrice publique",
      "instituteur public",
      "institutrice",
      "instituteur",
    ],
  },
  {
    canonique: "Pharmacien",
    categorie: "cadres",
    motifs: ["pharmacienne", "pharmacien", "medecin", "sage femme"],
  },
]

export function normaliserProfession(texte: string): string {
  return texte
    .replace(/œ/g, "oe")
    .replace(/Œ/g, "OE")
    .replace(/æ/g, "ae")
    .replace(/Æ/g, "AE")
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
}

export interface MotifIndexe {
  motif: string
  canonique: string
  categorie: IdCategorie
}

export const motifsTries: readonly MotifIndexe[] = ENTREES.flatMap((entree) =>
  entree.motifs.map((motif) => ({
    motif: normaliserProfession(motif),
    canonique: entree.canonique,
    categorie: entree.categorie,
  })),
).sort((a, b) => b.motif.length - a.motif.length)

export function couleurDe(id: IdCategorie): string {
  return CATEGORIES.find((categorie) => categorie.id === id)?.couleur ?? "#786c5c"
}
