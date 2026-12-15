import { ErreurDonnees } from "@/lib/donnees/erreurs"
import type {
  Arbre,
  Evenement,
  LienEnfant,
  LienFratrie,
  Personne,
  PrecisionDate,
  SourceEntree,
  SourceStructuree,
  Statut,
  StatutLien,
  Union,
} from "@/lib/types"

const STATUTS = new Set<Statut>(["prouve", "probable", "inconnu", "non-precise"])
const STATUTS_LIEN = new Set<StatutLien>([
  "prouve",
  "probable",
  "inconnu",
  "non-precise",
  "non-prouve",
])
const PRECISIONS = new Set<PrecisionDate>(["jour", "annee", "vers", "avant", "apres"])
const NATURES = new Set<Union["nature"]>(["mariage", "union", "separes", "hors-mariage"])
const SEXES = new Set<NonNullable<Personne["sexe"]>>(["homme", "femme"])
const NOM_IMAGE = /^[a-z0-9][a-z0-9._-]{0,120}\.(png|jpg|jpeg|webp)$/

const CLES_ARBRE = new Set(["titre", "personnes", "unions", "fratries"])
const CLES_PERSONNE = new Set([
  "id",
  "prenoms",
  "nom",
  "sexe",
  "generation",
  "ordre",
  "role",
  "roleCourt",
  "statut",
  "statutDetail",
  "vide",
  "lienSang",
  "naissance",
  "deces",
  "profession",
  "repere",
  "noteVie",
  "datesInconnues",
  "nomNaissance",
  "notes",
  "sources",
  "texte",
])
const CLES_EVENEMENT = new Set(["date", "lieu", "precision", "statut", "detail"])
const CLES_SOURCE = new Set(["texte", "url", "vue", "image"])
const CLES_UNION = new Set([
  "id",
  "partenaires",
  "nature",
  "statut",
  "detail",
  "date",
  "dateDetail",
  "dateStatut",
  "lieu",
  "divorce",
  "enfants",
])
const CLES_ENFANT = new Set(["id", "statut", "detail"])
const CLES_FRATRIE = new Set(["id", "a", "b", "libelle", "statut", "detail"])

function echec(chemin: string, detail: string): never {
  throw new ErreurDonnees("validation", `${chemin} : ${detail}`)
}

function objetPur(valeur: unknown, chemin: string, autorisees: Set<string>): Record<string, unknown> {
  if (!valeur || typeof valeur !== "object" || Array.isArray(valeur)) {
    echec(chemin, "objet attendu")
  }
  const entree = valeur as Record<string, unknown>
  for (const cle of Object.keys(entree)) {
    if (!autorisees.has(cle)) echec(`${chemin}.${cle}`, "champ inconnu")
  }
  return entree
}

function chaine(valeur: unknown, chemin: string, nonVide = false): string {
  if (typeof valeur !== "string") echec(chemin, "chaîne attendue")
  if (nonVide && valeur.trim().length === 0) echec(chemin, "chaîne vide")
  return valeur
}

function chaineOption(valeur: unknown, chemin: string): string | undefined {
  if (valeur === undefined) return undefined
  return chaine(valeur, chemin)
}

function booleenOption(valeur: unknown, chemin: string): boolean | undefined {
  if (valeur === undefined) return undefined
  if (typeof valeur !== "boolean") echec(chemin, "booléen attendu")
  return valeur
}

function entierPositif(valeur: unknown, chemin: string): number {
  if (typeof valeur !== "number" || !Number.isInteger(valeur) || valeur < 1) {
    echec(chemin, "entier >= 1 attendu")
  }
  return valeur
}

function dansEnsemble<T extends string>(valeur: unknown, ensemble: Set<T>, chemin: string): T {
  if (typeof valeur !== "string" || !ensemble.has(valeur as T)) {
    echec(chemin, `valeur hors domaine (${String(valeur)})`)
  }
  return valeur as T
}

function validerEvenement(valeur: unknown, chemin: string): Evenement {
  const entree = objetPur(valeur, chemin, CLES_EVENEMENT)
  const resultat: Evenement = {}
  const date = chaineOption(entree.date, `${chemin}.date`)
  const lieu = chaineOption(entree.lieu, `${chemin}.lieu`)
  const detail = chaineOption(entree.detail, `${chemin}.detail`)
  if (date !== undefined) resultat.date = date
  if (lieu !== undefined) resultat.lieu = lieu
  if (entree.precision !== undefined) {
    resultat.precision = dansEnsemble(entree.precision, PRECISIONS, `${chemin}.precision`)
  }
  if (entree.statut !== undefined) {
    resultat.statut = dansEnsemble(entree.statut, STATUTS, `${chemin}.statut`)
  }
  if (detail !== undefined) resultat.detail = detail
  return resultat
}

function validerUrlWeb(url: string, chemin: string): string {
  let parsee: URL
  try {
    parsee = new URL(url)
  } catch {
    echec(chemin, "adresse web invalide")
  }
  if (parsee.protocol !== "http:" && parsee.protocol !== "https:") {
    echec(chemin, "protocole http ou https attendu")
  }
  return url
}

function validerSource(valeur: unknown, chemin: string): SourceEntree {
  if (typeof valeur === "string") return valeur
  const entree = objetPur(valeur, chemin, CLES_SOURCE)
  const resultat: SourceStructuree = {
    texte: chaine(entree.texte, `${chemin}.texte`, true),
  }
  if (entree.url !== undefined) {
    resultat.url = validerUrlWeb(chaine(entree.url, `${chemin}.url`, true), `${chemin}.url`)
  }
  if (entree.vue !== undefined) {
    resultat.vue = entierPositif(entree.vue, `${chemin}.vue`)
  }
  if (entree.image !== undefined) {
    const image = chaine(entree.image, `${chemin}.image`, true)
    if (!NOM_IMAGE.test(image) || image.includes("..")) {
      echec(`${chemin}.image`, "nom de fichier image invalide")
    }
    resultat.image = image
  }
  return resultat
}

function validerPersonne(valeur: unknown, chemin: string): Personne {
  const entree = objetPur(valeur, chemin, CLES_PERSONNE)
  if (!Array.isArray(entree.notes)) echec(`${chemin}.notes`, "tableau attendu")
  if (!Array.isArray(entree.sources)) echec(`${chemin}.sources`, "tableau attendu")
  const personne: Personne = {
    id: chaine(entree.id, `${chemin}.id`, true),
    prenoms: chaine(entree.prenoms, `${chemin}.prenoms`),
    nom: chaine(entree.nom, `${chemin}.nom`),
    generation: entierPositif(entree.generation, `${chemin}.generation`),
    ordre: entierPositif(entree.ordre, `${chemin}.ordre`),
    role: chaine(entree.role, `${chemin}.role`),
    roleCourt: chaine(entree.roleCourt, `${chemin}.roleCourt`),
    statut: dansEnsemble(entree.statut, STATUTS, `${chemin}.statut`),
    statutDetail: chaine(entree.statutDetail, `${chemin}.statutDetail`),
    notes: entree.notes.map((note, idx) => chaine(note, `${chemin}.notes[${idx}]`)),
    sources: entree.sources.map((source, idx) => validerSource(source, `${chemin}.sources[${idx}]`)),
    texte: chaine(entree.texte, `${chemin}.texte`),
  }
  if (entree.sexe !== undefined) {
    personne.sexe = dansEnsemble(entree.sexe, SEXES, `${chemin}.sexe`)
  }
  const vide = booleenOption(entree.vide, `${chemin}.vide`)
  const lienSang = booleenOption(entree.lienSang, `${chemin}.lienSang`)
  const datesInconnues = booleenOption(entree.datesInconnues, `${chemin}.datesInconnues`)
  if (vide !== undefined) personne.vide = vide
  if (lienSang !== undefined) personne.lienSang = lienSang
  if (entree.naissance !== undefined) {
    personne.naissance = validerEvenement(entree.naissance, `${chemin}.naissance`)
  }
  if (entree.deces !== undefined) {
    personne.deces = validerEvenement(entree.deces, `${chemin}.deces`)
  }
  const profession = chaineOption(entree.profession, `${chemin}.profession`)
  const repere = chaineOption(entree.repere, `${chemin}.repere`)
  const noteVie = chaineOption(entree.noteVie, `${chemin}.noteVie`)
  const nomNaissance = chaineOption(entree.nomNaissance, `${chemin}.nomNaissance`)
  if (profession !== undefined) personne.profession = profession
  if (repere !== undefined) personne.repere = repere
  if (noteVie !== undefined) personne.noteVie = noteVie
  if (datesInconnues !== undefined) personne.datesInconnues = datesInconnues
  if (nomNaissance !== undefined) personne.nomNaissance = nomNaissance
  return personne
}

function validerEnfant(valeur: unknown, chemin: string): LienEnfant {
  const entree = objetPur(valeur, chemin, CLES_ENFANT)
  return {
    id: chaine(entree.id, `${chemin}.id`, true),
    statut: dansEnsemble(entree.statut, STATUTS_LIEN, `${chemin}.statut`),
    detail: chaine(entree.detail, `${chemin}.detail`),
  }
}

function validerUnion(valeur: unknown, chemin: string): Union {
  const entree = objetPur(valeur, chemin, CLES_UNION)
  if (!Array.isArray(entree.partenaires) || entree.partenaires.length < 1 || entree.partenaires.length > 2) {
    echec(`${chemin}.partenaires`, "un ou deux identifiants attendus")
  }
  if (!Array.isArray(entree.enfants)) echec(`${chemin}.enfants`, "tableau attendu")
  const partenaires = entree.partenaires.map((id, idx) =>
    chaine(id, `${chemin}.partenaires[${idx}]`, true),
  )
  if (partenaires.length === 2 && partenaires[0] === partenaires[1]) {
    echec(`${chemin}.partenaires`, "partenaire dupliqué")
  }
  const union: Union = {
    id: chaine(entree.id, `${chemin}.id`, true),
    partenaires,
    nature: dansEnsemble(entree.nature, NATURES, `${chemin}.nature`),
    statut: dansEnsemble(entree.statut, STATUTS_LIEN, `${chemin}.statut`),
    detail: chaine(entree.detail, `${chemin}.detail`),
    enfants: entree.enfants.map((enfant, idx) => validerEnfant(enfant, `${chemin}.enfants[${idx}]`)),
  }
  const date = chaineOption(entree.date, `${chemin}.date`)
  const dateDetail = chaineOption(entree.dateDetail, `${chemin}.dateDetail`)
  const lieu = chaineOption(entree.lieu, `${chemin}.lieu`)
  if (date !== undefined) union.date = date
  if (dateDetail !== undefined) union.dateDetail = dateDetail
  if (entree.dateStatut !== undefined) {
    union.dateStatut = dansEnsemble(entree.dateStatut, STATUTS_LIEN, `${chemin}.dateStatut`)
  }
  if (lieu !== undefined) union.lieu = lieu
  if (entree.divorce !== undefined) {
    union.divorce = validerEvenement(entree.divorce, `${chemin}.divorce`)
  }
  return union
}

function validerFratrie(valeur: unknown, chemin: string): LienFratrie {
  const entree = objetPur(valeur, chemin, CLES_FRATRIE)
  const a = chaine(entree.a, `${chemin}.a`, true)
  const b = chaine(entree.b, `${chemin}.b`, true)
  if (a === b) echec(chemin, "fratrie vers la même personne")
  return {
    id: chaine(entree.id, `${chemin}.id`, true),
    a,
    b,
    libelle: chaine(entree.libelle, `${chemin}.libelle`),
    statut: dansEnsemble(entree.statut, STATUTS_LIEN, `${chemin}.statut`),
    detail: chaine(entree.detail, `${chemin}.detail`),
  }
}

export function validerArbre(valeur: unknown): Arbre {
  const entree = objetPur(valeur, "arbre", CLES_ARBRE)
  if (!Array.isArray(entree.personnes) || entree.personnes.length === 0) {
    echec("arbre.personnes", "au moins une personne attendue")
  }
  if (!Array.isArray(entree.unions)) echec("arbre.unions", "tableau attendu")
  if (!Array.isArray(entree.fratries)) echec("arbre.fratries", "tableau attendu")

  const personnes = entree.personnes.map((item, idx) =>
    validerPersonne(item, `arbre.personnes[${idx}]`),
  )
  const unions = entree.unions.map((item, idx) => validerUnion(item, `arbre.unions[${idx}]`))
  const fratries = entree.fratries.map((item, idx) =>
    validerFratrie(item, `arbre.fratries[${idx}]`),
  )

  const parId = new Map<string, Personne>()
  for (const personne of personnes) {
    if (parId.has(personne.id)) {
      throw new ErreurDonnees("integrite", `personne dupliquée : ${personne.id}`)
    }
    parId.set(personne.id, personne)
  }

  const idsUnion = new Set<string>()
  for (const union of unions) {
    if (idsUnion.has(union.id)) {
      throw new ErreurDonnees("integrite", `union dupliquée : ${union.id}`)
    }
    idsUnion.add(union.id)
    for (const id of union.partenaires) {
      if (!parId.has(id)) {
        throw new ErreurDonnees("integrite", `union ${union.id} : personne absente (${id})`)
      }
    }
    const genParents = new Set(union.partenaires.map((id) => parId.get(id)!.generation))
    if (genParents.size !== 1) {
      throw new ErreurDonnees("integrite", `union ${union.id} : partenaires sur deux générations`)
    }
    const genParent = [...genParents][0]!
    const enfantsVus = new Set<string>()
    for (const enfant of union.enfants) {
      if (enfantsVus.has(enfant.id)) {
        throw new ErreurDonnees("integrite", `union ${union.id} : enfant dupliqué (${enfant.id})`)
      }
      enfantsVus.add(enfant.id)
      const fiche = parId.get(enfant.id)
      if (!fiche) {
        throw new ErreurDonnees(
          "integrite",
          `union ${union.id} : enfant absent (${enfant.id})`,
        )
      }
      if (fiche.generation !== genParent - 1) {
        throw new ErreurDonnees(
          "integrite",
          `union ${union.id} : génération incohérente pour ${enfant.id}`,
        )
      }
    }
  }

  const idsFratrie = new Set<string>()
  for (const fratrie of fratries) {
    if (idsFratrie.has(fratrie.id)) {
      throw new ErreurDonnees("integrite", `fratrie dupliquée : ${fratrie.id}`)
    }
    idsFratrie.add(fratrie.id)
    const a = parId.get(fratrie.a)
    const b = parId.get(fratrie.b)
    if (!a || !b) {
      throw new ErreurDonnees("integrite", `fratrie ${fratrie.id} : personne absente`)
    }
    if (a.generation !== b.generation) {
      throw new ErreurDonnees("integrite", `fratrie ${fratrie.id} : générations différentes`)
    }
  }

  return {
    titre: chaine(entree.titre, "arbre.titre", true),
    personnes,
    unions,
    fratries,
  }
}
