import {
  accord,
  libelleStatut,
  quandClair,
} from "@/lib/afficher"
import { idsHomonymes, nomDistingue } from "@/lib/homonymes"
import { lieuClair } from "@/lib/lieux"
import { liensDe } from "@/lib/relations"
import { preparerSource, sourcesUniques, type SourceAffichee } from "@/lib/sources"
import type { Arbre, Evenement, Personne, StatutLien, Union } from "@/lib/types"

export type Rubrique =
  | "naissance"
  | "deces"
  | "profession"
  | "unions"
  | "parents"
  | "enfants"
  | "fratrie"
  | "sources"
  | "notes"

export interface Morceau {
  id: string
  nom: string
}

export interface LigneLien {
  avant: string
  personne: Morceau | null
  inconnu: string
  apres: string
  complement: string
  avec: Morceau | null
  statut?: StatutLien
  precisions: string[]
}

export interface RubriqueLiens {
  lignes: LigneLien[]
  vide: string
  precisions: string[]
}

export interface FaitFiche {
  texte: string
  statut: StatutLien
  precisions: string[]
}

export interface FicheVue {
  rubriques: Rubrique[]
  precisionsNom: string[]
  precisionsStatut: string[]
  naissance: FaitFiche
  deces: FaitFiche
  profession: { texte: string; precisions: string[] } | null
  unions: RubriqueLiens
  parents: RubriqueLiens
  enfants: RubriqueLiens
  fratrie: RubriqueLiens
  sources: SourceAffichee[]
  notes: string[]
}

const HORS_ARCHIVE = /t[eé]moignages?|bulletin\s+d['’]histoire\s+locale/i
const CHEMIN_ACTE = /\b(?:fichier\s+)?actes\/[^\s,;)]+?\.pdf\b/gi
const SUIVI =
  /\b(?:ajout(?:é|e)|complét(?:é|e)|corrig(?:é|e)|mis à jour|vérifi(?:é|e))(?:\s+ajout(?:é|e))?\s+(?:avec\s+(?:l['’]accord\s+(?:du\s+propri[eé]taire|de\s+Camille)|son\s+accord)|par\s+(?:le\s+propri[eé]taire|Camille))(?:\s+le\s+\d{1,2}\/\d{1,2}\/\d{4})?/gi
const UTILE =
  /lecture incertaine|homonyme|reliure|à reconfirmer|a confirmer|incertain|non retenu|écart|ecart|corrig|et non|\d+\s*h\b|avenue|chaussée|rue |domicili|ans en|vivant|bapt|pluviôse|latin|naturalis|mobilis|adresse|mairie|mention marginale|ne (?:le |la |les )?nomme pas|tailleur|maçon|macon|peintre|cordonnier|menuisier|architecte|imprimeur|vigneron|couturi|électricien|electricien|cultivateur|chauffeur|ménag|menag|repasseuse|ajusteur|facteur|propriétaire|proprietaire|comptable|marin|paludier|carrier|tonnelier|forgeron/i

export function estHorsArchive(texte: string): boolean {
  return HORS_ARCHIVE.test(texte)
}

function ranger(texte: string): string {
  let propre = texte.replace(/\s+/g, " ").trim()
  propre = propre.replace(/(\s*[,;]\s*){2,}/g, ", ")
  propre = propre.replace(/\s+([,.;)])/g, "$1")
  propre = propre.replace(/[ \t]*[,;][ \t]*(?=[)\]»])/g, "")
  propre = propre.replace(/\(\s*[,;]\s*/g, "(")
  propre = propre.replace(/\[\s*[,;]\s*/g, "[")
  propre = propre.replace(/\(\s*\)/g, "")
  propre = propre.replace(/\[\s*\]/g, "")
  propre = propre.replace(/^[\s,;.\-–—]+/, "")
  propre = propre.replace(/[\s,;:\-–—]+$/, "")
  propre = propre.replace(/\s{2,}/g, " ")
  return propre.trim()
}

export function texteAffiche(brut: string): string {
  return ranger(
    brut.replace(new RegExp(CHEMIN_ACTE.source, "gi"), " ").replace(new RegExp(SUIVI.source, "gi"), " "),
  )
}

export function estRediteFamille(texte: string): boolean {
  const t = texte.replace(/\s+/g, " ").trim()
  if (!t) return true
  if (UTILE.test(t)) return false
  if (/^(?:dates?(?: et lieux?)? inconnu(?:e|es|s)?|lieu\s*\??|parents non indiqués|nom de famille non indiqué|autre femme \(inconnue\))$/i.test(t)) {
    return true
  }
  if (/^le document ne dit pas\b/i.test(t)) return true
  if (/^enfants avec\b/i.test(t)) return true
  if (/^sans lien de sang\b/i.test(t)) return true
  if (/^ni le père\b/i.test(t)) return true
  if (/^beau-père\b/i.test(t)) return true
  return /^(?:sa |son |ses )?(?:fils|fille|père|mère|parents|frère|frere|sœur|soeur|époux|epoux|épouse|epouse|enfant|enfants|beau-père|beau-pere|beau-fils|beau-frère|beau-frere|demi-frère|demi-frere|demi-sœur|demi-soeur|union avec|marié|mariée|mariee|mariés|maries)\b/i.test(t)
}

type Cible = "personne" | "naissance" | "deces" | "profession" | "union" | "parents" | "enfants" | "fratrie"

function sansAccent(texte: string): string {
  return texte
    .replace(/œ/g, "oe")
    .replace(/Œ/g, "OE")
    .replace(/æ/g, "ae")
    .replace(/Æ/g, "AE")
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
}

function ciblesDuTexte(texte: string): Cible[] {
  const brut = texte.toLowerCase()
  const t = sansAccent(texte)
  const cibles: Cible[] = []
  if (/\bdeces\b|\bdecede/.test(t)) cibles.push("deces")
  if (/\bnaissance\b|\bne\b|\bnee\b|\blieu\s*:/.test(t)) cibles.push("naissance")
  if (/mariée?s?|mariage|époux|épouse|divorc|\bunion\b/i.test(brut)) cibles.push("union")
  if (/\bfrere\b|\bsoeur\b|\bfratrie\b/.test(t)) cibles.push("fratrie")
  if (/\bfils de\b|\bfille de\b/.test(t)) cibles.push("parents")
  if (/\bmaternite\b|\bpaternite\b|\blien de pere\b|\blien de mere\b|\bpere d|\bmere d|\benfants avec\b/.test(t)) {
    cibles.push("enfants")
  }
  if (/\bparents?\b|\bfiliation\b/.test(t)) cibles.push("parents")
  if (/\bprofession\b|\barchitecte\b|\bcomptable\b|\bcouturi|\bvigneron|\bchauffeur\b|\bmenag/.test(t)) {
    cibles.push("profession")
  }
  return cibles
}

export function cibleDuTexte(texte: string): Cible {
  const cibles = ciblesDuTexte(texte)
  return cibles.length === 1 ? cibles[0] : "personne"
}

function decouper(texte: string): string[] {
  return texte
    .split(/(?<=[.!?])\s+(?=\p{Lu})/u)
    .map((phrase) => phrase.trim())
    .filter(Boolean)
}

function ajouter(lignes: string[], texte: string) {
  const propre = texte.trim()
  if (!propre) return
  const cle = sansAccent(propre)
  for (let i = 0; i < lignes.length; i += 1) {
    const autre = sansAccent(lignes[i])
    if (autre === cle || autre.includes(cle)) return
    if (cle.includes(autre)) {
      lignes[i] = propre
      return
    }
  }
  lignes.push(propre)
}

function norm(texte: string): string {
  return sansAccent(texte).replace(/[.]+$/g, "").trim()
}

function personneParId(arbre: Arbre, id: string): Personne | undefined {
  return arbre.personnes.find((item) => item.id === id)
}

function evenementVide(evenement: Evenement | undefined): boolean {
  return !evenement || (!evenement.date && !evenement.lieu && !evenement.precision && !evenement.detail && !evenement.statut)
}

function statutFait(evenement: Evenement | undefined, personne: Personne): StatutLien {
  if (evenementVide(evenement)) return "inconnu"
  if (evenement?.statut) return evenement.statut
  return personne.statut === "non-precise" ? "non-precise" : personne.statut
}

function precisionSurLaLigne(precision: string | undefined, aUneDate: boolean): string {
  if (!precision || aUneDate) return ""
  const texte = texteAffiche(precision)
  if (!texte) return ""
  if (/^décédé$/i.test(texte)) return ""
  if (/incert|lecture|non retenu|année seule|^jour$|^annee$|^vers$|^avant$|^apres$/i.test(texte)) return ""
  return texte
}

function ligneEvenement(evenement: Evenement | undefined, lieu: (valeur?: string) => string | undefined): string {
  const date = evenement?.date ? quandClair(evenement.date) : ""
  const ou = lieu(evenement?.lieu)
  const precision = precisionSurLaLigne(evenement?.precision, Boolean(date))
  if (!date && !ou && precision) return `${precision}, lieu inconnu`
  return `${date || "date inconnue"}, ${ou || "lieu inconnu"}`
}

function cleDate(date?: string): number | null {
  if (!date) return null
  const num = date.match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/)
  if (num) return Number(num[3]) * 10000 + Number(num[2]) * 100 + Number(num[1])
  const an = date.match(/(\d{4})/)
  return an ? Number(an[1]) * 10000 : null
}

function trierUnions(unions: Union[], id: string): Union[] {
  return unions
    .filter((union) => union.partenaires.includes(id))
    .map((union, index) => ({ union, index, cle: cleDate(union.date) }))
    .sort((a, b) => {
      if (a.cle == null && b.cle == null) return a.index - b.index
      if (a.cle == null) return 1
      if (b.cle == null) return -1
      if (a.cle !== b.cle) return a.cle - b.cle
      return a.index - b.index
    })
    .map((item) => item.union)
}

function libelleAbsent(personne: Personne, autre: Personne | null): string {
  if (autre?.vide) {
    if (autre.sexe === "homme") return "un homme inconnu"
    if (autre.sexe === "femme") return "une femme inconnue"
    return "une personne inconnue"
  }
  if (personne.sexe === "femme") return "un père non nommé"
  if (personne.sexe === "homme") return "une mère non nommée"
  return "une personne non nommée"
}

function garderPhrase(phrase: string): boolean {
  if (!phrase.trim()) return false
  if (estHorsArchive(phrase)) return true
  if (UTILE.test(phrase)) return true
  return false
}

function integrerPrecision(lignes: string[], evenement: Evenement | undefined, masquerHorsArchive: boolean) {
  const precision = evenement?.precision
  if (!precision) return
  if (/^jour$|^annee$|^vers$|^avant$|^apres$/i.test(precision.trim())) return
  if (precisionSurLaLigne(precision, Boolean(evenement?.date))) return
  const texte = texteAffiche(precision)
  if (!texte || /^décédé$/i.test(texte)) return
  if (estHorsArchive(texte) && masquerHorsArchive) return
  ajouter(lignes, texte)
}

function integrerPhrases(lignes: string[], brut: string, masquerHorsArchive: boolean) {
  const propre = texteAffiche(brut)
  if (!propre) return
  for (const phrase of decouper(propre)) {
    if (!garderPhrase(phrase)) continue
    if (estHorsArchive(phrase) && masquerHorsArchive) continue
    ajouter(lignes, phrase)
  }
}

function memeTexte(a: string, b: string | undefined): boolean {
  if (!b) return false
  return norm(a) === norm(b)
}

export function composerFiche(
  arbre: Arbre,
  personne: Personne,
  connus: Map<string, string>,
): FicheVue {
  const lieu = (valeur?: string) => lieuClair(valeur, connus)
  const homonymes = idsHomonymes(arbre.personnes)
  const liens = liensDe(arbre, personne.id)
  const unionsTriees = trierUnions(arbre.unions, personne.id)

  const sources: SourceAffichee[] = []
  const horsArchives: string[] = []
  for (const source of sourcesUniques(personne.sources)) {
    const brut = typeof source === "string" ? source : source.texte
    const nettoye = texteAffiche(brut)
    if (!nettoye) continue
    if (estHorsArchive(brut) || estHorsArchive(nettoye)) {
      horsArchives.push(nettoye)
      continue
    }
    sources.push(
      typeof source === "string"
        ? preparerSource(nettoye, connus)
        : preparerSource({ ...source, texte: nettoye }, connus),
    )
  }
  const aArchive = sources.length > 0

  const naissancePrecisions: string[] = []
  const decesPrecisions: string[] = []
  const professionPrecisions: string[] = []
  const unionPrecisions: string[] = []
  const parentsPrecisions: string[] = []
  const enfantsPrecisions: string[] = []
  const fratriePrecisions: string[] = []
  const precisionsNom: string[] = []
  const precisionsStatut: string[] = []
  const notes: string[] = []

  const naissanceStatut = statutFait(personne.naissance, personne)
  const decesStatut = statutFait(personne.deces, personne)

  const prouve: Record<Cible, boolean> = {
    personne: personne.statut === "prouve" && aArchive,
    naissance: naissanceStatut === "prouve" && aArchive,
    deces: decesStatut === "prouve" && aArchive,
    profession: false,
    union: unionsTriees.length > 0 && unionsTriees.every((union) => union.statut === "prouve") && aArchive,
    parents: liens.parents.length > 0 && liens.parents.every((parent) => parent.statut === "prouve") && aArchive,
    enfants: liens.enfants.length > 0 && liens.enfants.every((enfant) => enfant.statut === "prouve") && aArchive,
    fratrie: liens.fratrie.length > 0 && liens.fratrie.every((lien) => lien.statut === "prouve") && aArchive,
  }

  function deposer(cible: Cible, texte: string, forcer = false) {
    const propre = texte.trim()
    if (!propre) return
    const hors = estHorsArchive(propre)
    if (hors && prouve[cible]) return
    if (!hors && !forcer && cible !== "personne") return
    const sac =
      cible === "naissance" ? naissancePrecisions
      : cible === "deces" ? decesPrecisions
      : cible === "profession" ? professionPrecisions
      : cible === "union" ? unionPrecisions
      : cible === "parents" ? parentsPrecisions
      : cible === "enfants" ? enfantsPrecisions
      : cible === "fratrie" ? fratriePrecisions
      : precisionsStatut
    ajouter(sac, propre)
  }

  function deposerLibre(texte: string, origine: "statut" | "note" | "source") {
    const propre = texteAffiche(texte)
    if (!propre) return
    for (const phrase of decouper(propre)) {
      if (estRediteFamille(phrase) && !estHorsArchive(phrase)) continue
      if (/homonyme|lecture incertaine|reliure|nom coupé|nom coupe/i.test(phrase) && cibleDuTexte(phrase) === "personne") {
        if (!(estHorsArchive(phrase) && prouve.personne)) ajouter(precisionsNom, phrase)
        continue
      }
      if (memeTexte(phrase, personne.noteVie) || memeTexte(phrase, personne.repere)) continue
      const cible = cibleDuTexte(phrase)
      if (cible === "personne") {
        if (estHorsArchive(phrase)) {
          if (!prouve.personne) ajouter(precisionsStatut, phrase)
          continue
        }
        if (/^(?:prouvé|probable|inconnu|non prouvé|non précisé)\b[. ]*$/i.test(phrase)) continue
        if (origine === "note") ajouter(notes, phrase)
        else ajouter(precisionsStatut, phrase)
        continue
      }
      if (!garderPhrase(phrase) && !estHorsArchive(phrase)) continue
      deposer(cible, phrase, true)
    }
  }

  integrerPrecision(naissancePrecisions, personne.naissance, prouve.naissance)
  if (personne.naissance?.detail) {
    integrerPhrases(naissancePrecisions, personne.naissance.detail, prouve.naissance)
  }
  integrerPrecision(decesPrecisions, personne.deces, prouve.deces)
  if (personne.deces?.detail) integrerPhrases(decesPrecisions, personne.deces.detail, prouve.deces)
  if (personne.repere) ajouter(naissancePrecisions, texteAffiche(personne.repere))
  if (personne.noteVie) {
    const vie = texteAffiche(personne.noteVie)
    if (/vivant/i.test(vie)) ajouter(decesPrecisions, vie)
    else ajouter(notes, vie)
  }

  for (const texte of horsArchives) deposerLibre(texte, "source")
  deposerLibre(personne.statutDetail, "statut")
  for (const note of personne.notes) deposerLibre(note, "note")

  let profession: FicheVue["profession"] = null
  if (personne.profession) {
    const brut = personne.profession
    const texte = texteAffiche(brut.replace(/\s*\(([^)]*t[eé]moignages?[^)]*)\)/gi, " "))
    if (texte) {
      if (estHorsArchive(brut)) deposer("profession", texteAffiche(brut), true)
      const archiveCite = sources.some((source) => sansAccent(source.texte).includes(sansAccent(texte)))
      prouve.profession = archiveCite && aArchive
      if (prouve.profession) professionPrecisions.length = 0
      profession = { texte, precisions: professionPrecisions }
    }
  }
  if (!profession) {
    for (const precision of professionPrecisions) ajouter(notes, precision)
  }

  const plusieursUnions = unionsTriees.length > 1
  const unions: RubriqueLiens = {
    lignes: unionsTriees.map((union) => ligneUnion(arbre, personne, union, lieu, aArchive, homonymes)),
    vide: "aucune union connue",
    precisions: unionPrecisions,
  }
  if (unions.lignes.length === 1) {
    for (const precision of unionPrecisions) ajouter(unions.lignes[0].precisions, precision)
    unions.precisions = []
  }

  const parents: RubriqueLiens = {
    lignes: liens.parents.map((parent) => ({
      avant: "",
      personne: { id: parent.id, nom: nomDe(arbre, parent.id, homonymes) },
      inconnu: "",
      apres: "",
      complement: "",
      avec: null,
      statut: parent.statut,
      precisions: precisionsLien(parent.detail, parent.statut, aArchive),
    })),
    vide: "parents inconnus",
    precisions: parentsPrecisions,
  }

  const enfants: RubriqueLiens = {
    lignes: enfantsDe(arbre, personne.id).map((enfant) => {
      const autre = enfant.autreId ? personneParId(arbre, enfant.autreId) ?? null : null
      const avec = plusieursUnions
        ? autre && !autre.vide
          ? { id: autre.id, nom: nomDistingue(autre, homonymes) }
          : { id: autre?.id ?? "", nom: libelleAbsent(personne, autre) }
        : null
      return {
        avant: "",
        personne: { id: enfant.id, nom: nomDe(arbre, enfant.id, homonymes) },
        inconnu: "",
        apres: "",
        complement: "",
        avec: avec && avec.nom ? { id: avec.id, nom: avec.nom } : null,
        statut: enfant.statut,
        precisions: precisionsLien(enfant.detail, enfant.statut, aArchive),
      }
    }),
    vide: "aucun enfant connu",
    precisions: enfantsPrecisions,
  }
  if (enfants.lignes.length === 1) {
    for (const precision of enfantsPrecisions) ajouter(enfants.lignes[0].precisions, precision)
    enfants.precisions = []
  }

  const fratrie: RubriqueLiens = {
    lignes: [
      ...liens.fratrie.map((lien) => ({
        avant: "",
        personne: { id: lien.id, nom: nomDe(arbre, lien.id, homonymes) },
        inconnu: "",
        apres: "",
        complement: `, ${lien.libelle}`,
        avec: null,
        statut: lien.statut,
        precisions: precisionsLien(lien.detail, lien.statut, aArchive),
      })),
      ...liens.demi.map((lien) => ({
        avant: "",
        personne: { id: lien.id, nom: nomDe(arbre, lien.id, homonymes) },
        inconnu: "",
        apres: "",
        complement: `, ${lien.libelle}`,
        avec: null,
        precisions: [],
      })),
    ],
    vide: "aucun frère ou sœur connu",
    precisions: fratriePrecisions,
  }
  if (liens.demi.length) {
    ajouter(fratrie.precisions, "Un seul parent en commun, d'après les filiations.")
  }
  if (fratrie.lignes.length === 1) {
    for (const precision of fratrie.precisions) ajouter(fratrie.lignes[0].precisions, precision)
    fratrie.precisions = []
  }

  const rubriques: Rubrique[] = ["naissance", "deces"]
  if (profession) rubriques.push("profession")
  rubriques.push("unions", "parents", "enfants", "fratrie", "sources")
  if (notes.length) rubriques.push("notes")

  return {
    rubriques,
    precisionsNom,
    precisionsStatut,
    naissance: {
      texte: ligneEvenement(personne.naissance, lieu),
      statut: naissanceStatut,
      precisions: naissancePrecisions,
    },
    deces: {
      texte: ligneEvenement(personne.deces, lieu),
      statut: decesStatut,
      precisions: decesPrecisions,
    },
    profession,
    unions,
    parents,
    enfants,
    fratrie,
    sources,
    notes,
  }
}

function nomDe(arbre: Arbre, id: string, homonymes: ReadonlySet<string>): string {
  const trouve = personneParId(arbre, id)
  return trouve ? nomDistingue(trouve, homonymes) : id
}

function precisionsLien(detail: string, statut: StatutLien, aArchive: boolean): string[] {
  const lignes: string[] = []
  integrerPhrases(lignes, detail, statut === "prouve" && aArchive)
  return lignes
}

function enfantsDe(arbre: Arbre, id: string): { id: string; statut: StatutLien; detail: string; autreId: string | null }[] {
  const resultat: { id: string; statut: StatutLien; detail: string; autreId: string | null }[] = []
  for (const union of trierUnions(arbre.unions, id)) {
    const autre = union.partenaires.find((partenaire) => partenaire !== id) ?? null
    for (const enfant of union.enfants) {
      resultat.push({ id: enfant.id, statut: enfant.statut, detail: enfant.detail, autreId: autre })
    }
  }
  return resultat
}

function ligneUnion(
  arbre: Arbre,
  personne: Personne,
  union: Union,
  lieu: (valeur?: string) => string | undefined,
  aArchive: boolean,
  homonymes: ReadonlySet<string>,
): LigneLien {
  const autreId = union.partenaires.find((partenaire) => partenaire !== personne.id) ?? null
  const autre = autreId ? personneParId(arbre, autreId) ?? null : null
  const nom = autre && !autre.vide ? nomDistingue(autre, homonymes) : libelleAbsent(personne, autre)
  const date = union.date ? quandClair(union.date) : ""
  const ou = lieu(union.lieu) ?? ""
  const moment = [date, ou].filter(Boolean).join(", ")
  let avant: string
  let apres = ""
  if (union.nature === "hors-mariage") {
    avant = moment ? `union hors mariage ${moment} avec` : "union hors mariage avec"
  } else if (union.nature === "union") {
    avant = moment ? `${moment} avec` : "avec"
    apres = "(mariage non indiqué)"
  } else {
    avant = moment ? `mariage ${moment} avec` : "mariage avec"
  }
  if (union.nature === "separes" || union.divorce) {
    const dDate = union.divorce?.date ? quandClair(union.divorce.date) : ""
    const dLieu = union.divorce?.lieu ? (lieu(union.divorce.lieu) ?? "") : ""
    const transc = union.divorce?.precision ? texteAffiche(union.divorce?.precision) : ""
    const divorce = [accord("divorcé", personne.sexe), dDate, dLieu, transc].filter(Boolean).join(", ")
    apres = [apres, divorce].filter(Boolean).join(", ")
  }
  const precisions: string[] = []
  if (union.dateStatut && union.dateStatut !== "prouve") {
    ajouter(precisions, `Date ${libelleStatut(union.dateStatut).toLowerCase()}.`)
  }
  if (union.dateDetail) integrerPhrases(precisions, union.dateDetail, union.statut === "prouve" && aArchive)
  integrerPhrases(precisions, union.detail, union.statut === "prouve" && aArchive)
  return {
    avant,
    personne: autre ? { id: autre.id, nom } : null,
    inconnu: autre ? "" : nom,
    apres,
    complement: "",
    avec: null,
    statut: union.statut,
    precisions,
  }
}
