import type {
  LigneEnfant,
  LigneFratrie,
  LigneNote,
  LignePartenaire,
  LignePersonne,
  LignesArbre,
  LigneSource,
  LigneUnion,
} from "@/lib/donnees/modele"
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
  Union,
} from "@/lib/types"

interface ColonnesEvenement {
  present: boolean
  date: string | null
  lieu: string | null
  precision: PrecisionDate | null
  statut: Statut | null
  detail: string | null
}

function decomposerEvenement(evenement: Evenement | undefined): ColonnesEvenement {
  if (!evenement) {
    return {
      present: false,
      date: null,
      lieu: null,
      precision: null,
      statut: null,
      detail: null,
    }
  }
  return {
    present: true,
    date: evenement.date ?? null,
    lieu: evenement.lieu ?? null,
    precision: evenement.precision ?? null,
    statut: evenement.statut ?? null,
    detail: evenement.detail ?? null,
  }
}

function reconstruireEvenement(colonnes: ColonnesEvenement): Evenement | undefined {
  if (!colonnes.present) return undefined
  const evenement: Evenement = {}
  if (colonnes.date !== null) evenement.date = colonnes.date
  if (colonnes.lieu !== null) evenement.lieu = colonnes.lieu
  if (colonnes.precision !== null) evenement.precision = colonnes.precision
  if (colonnes.statut !== null) evenement.statut = colonnes.statut
  if (colonnes.detail !== null) evenement.detail = colonnes.detail
  return evenement
}

export function decomposer(arbre: Arbre): LignesArbre {
  const personnes: LignePersonne[] = []
  const notes: LigneNote[] = []
  const sources: LigneSource[] = []

  for (const personne of arbre.personnes) {
    const naissance = decomposerEvenement(personne.naissance)
    const deces = decomposerEvenement(personne.deces)
    personnes.push({
      id: personne.id,
      prenoms: personne.prenoms,
      nom: personne.nom,
      sexe: personne.sexe ?? null,
      generation: personne.generation,
      ordre: personne.ordre,
      role: personne.role,
      role_court: personne.roleCourt,
      statut: personne.statut,
      statut_detail: personne.statutDetail,
      vide: personne.vide ?? null,
      lien_sang: personne.lienSang ?? null,
      naissance_present: naissance.present,
      naissance_date: naissance.date,
      naissance_lieu: naissance.lieu,
      naissance_precision: naissance.precision,
      naissance_statut: naissance.statut,
      naissance_detail: naissance.detail,
      deces_present: deces.present,
      deces_date: deces.date,
      deces_lieu: deces.lieu,
      deces_precision: deces.precision,
      deces_statut: deces.statut,
      deces_detail: deces.detail,
      profession: personne.profession ?? null,
      repere: personne.repere ?? null,
      note_vie: personne.noteVie ?? null,
      dates_inconnues: personne.datesInconnues ?? null,
      nom_naissance: personne.nomNaissance ?? null,
      texte: personne.texte,
    })

    personne.notes.forEach((texte, position) => {
      notes.push({ personne_id: personne.id, position, texte })
    })

    personne.sources.forEach((source, position) => {
      if (typeof source === "string") {
        sources.push({
          personne_id: personne.id,
          position,
          forme: "chaine",
          texte: source,
          url: null,
          vue: null,
          image: null,
        })
      } else {
        sources.push({
          personne_id: personne.id,
          position,
          forme: "objet",
          texte: source.texte,
          url: source.url ?? null,
          vue: source.vue ?? null,
          image: source.image ?? null,
        })
      }
    })
  }

  const unions: LigneUnion[] = []
  const partenaires: LignePartenaire[] = []
  const enfants: LigneEnfant[] = []

  arbre.unions.forEach((union, position) => {
    const divorce = decomposerEvenement(union.divorce)
    unions.push({
      id: union.id,
      position,
      nature: union.nature,
      statut: union.statut,
      detail: union.detail,
      date: union.date ?? null,
      date_detail: union.dateDetail ?? null,
      date_statut: union.dateStatut ?? null,
      lieu: union.lieu ?? null,
      divorce_present: divorce.present,
      divorce_date: divorce.date,
      divorce_lieu: divorce.lieu,
      divorce_precision: divorce.precision,
      divorce_statut: divorce.statut,
      divorce_detail: divorce.detail,
    })
    union.partenaires.forEach((personneId, idx) => {
      partenaires.push({ union_id: union.id, position: idx, personne_id: personneId })
    })
    union.enfants.forEach((enfant, idx) => {
      enfants.push({
        union_id: union.id,
        position: idx,
        personne_id: enfant.id,
        statut: enfant.statut,
        detail: enfant.detail,
      })
    })
  })

  const fratries: LigneFratrie[] = arbre.fratries.map((fratrie, position) => ({
    id: fratrie.id,
    position,
    a: fratrie.a,
    b: fratrie.b,
    libelle: fratrie.libelle,
    statut: fratrie.statut,
    detail: fratrie.detail,
  }))

  return {
    arbre: { id: 1, titre: arbre.titre },
    personnes,
    notes,
    sources,
    unions,
    partenaires,
    enfants,
    fratries,
  }
}

export function reconstruire(lignes: LignesArbre): Arbre {
  const notesParPersonne = new Map<string, LigneNote[]>()
  for (const note of lignes.notes) {
    const liste = notesParPersonne.get(note.personne_id) ?? []
    liste.push(note)
    notesParPersonne.set(note.personne_id, liste)
  }

  const sourcesParPersonne = new Map<string, LigneSource[]>()
  for (const source of lignes.sources) {
    const liste = sourcesParPersonne.get(source.personne_id) ?? []
    liste.push(source)
    sourcesParPersonne.set(source.personne_id, liste)
  }

  const personnesTries = [...lignes.personnes].sort(
    (a, b) => a.ordre - b.ordre || a.id.localeCompare(b.id),
  )

  const personnes: Personne[] = personnesTries.map((ligne) => {
    const notes = (notesParPersonne.get(ligne.id) ?? [])
      .sort((a, b) => a.position - b.position)
      .map((item) => item.texte)

    const sources: SourceEntree[] = (sourcesParPersonne.get(ligne.id) ?? [])
      .sort((a, b) => a.position - b.position)
      .map((item) => {
        if (item.forme === "chaine") return item.texte
        const structuree: SourceStructuree = { texte: item.texte }
        if (item.url !== null) structuree.url = item.url
        if (item.vue !== null) structuree.vue = item.vue
        if (item.image !== null) structuree.image = item.image
        return structuree
      })

    const naissance = reconstruireEvenement({
      present: ligne.naissance_present,
      date: ligne.naissance_date,
      lieu: ligne.naissance_lieu,
      precision: ligne.naissance_precision,
      statut: ligne.naissance_statut,
      detail: ligne.naissance_detail,
    })

    const deces = reconstruireEvenement({
      present: ligne.deces_present,
      date: ligne.deces_date,
      lieu: ligne.deces_lieu,
      precision: ligne.deces_precision,
      statut: ligne.deces_statut,
      detail: ligne.deces_detail,
    })

    const personne: Personne = {
      id: ligne.id,
      prenoms: ligne.prenoms,
      nom: ligne.nom,
      ...(ligne.sexe !== null ? { sexe: ligne.sexe } : {}),
      generation: ligne.generation,
      ordre: ligne.ordre,
      role: ligne.role,
      roleCourt: ligne.role_court,
      statut: ligne.statut,
      statutDetail: ligne.statut_detail,
      ...(ligne.vide !== null ? { vide: ligne.vide } : {}),
      ...(ligne.lien_sang !== null ? { lienSang: ligne.lien_sang } : {}),
      ...(naissance !== undefined ? { naissance } : {}),
      ...(deces !== undefined ? { deces } : {}),
      ...(ligne.profession !== null ? { profession: ligne.profession } : {}),
      ...(ligne.repere !== null ? { repere: ligne.repere } : {}),
      ...(ligne.note_vie !== null ? { noteVie: ligne.note_vie } : {}),
      ...(ligne.dates_inconnues !== null ? { datesInconnues: ligne.dates_inconnues } : {}),
      ...(ligne.nom_naissance !== null ? { nomNaissance: ligne.nom_naissance } : {}),
      notes,
      sources,
      texte: ligne.texte,
    }
    return personne
  })

  const partenairesParUnion = new Map<string, LignePartenaire[]>()
  for (const part of lignes.partenaires) {
    const liste = partenairesParUnion.get(part.union_id) ?? []
    liste.push(part)
    partenairesParUnion.set(part.union_id, liste)
  }

  const enfantsParUnion = new Map<string, LigneEnfant[]>()
  for (const enfant of lignes.enfants) {
    const liste = enfantsParUnion.get(enfant.union_id) ?? []
    liste.push(enfant)
    enfantsParUnion.set(enfant.union_id, liste)
  }

  const unions: Union[] = [...lignes.unions]
    .sort((a, b) => a.position - b.position)
    .map((ligne) => {
      const divorce = reconstruireEvenement({
        present: ligne.divorce_present,
        date: ligne.divorce_date,
        lieu: ligne.divorce_lieu,
        precision: ligne.divorce_precision,
        statut: ligne.divorce_statut,
        detail: ligne.divorce_detail,
      })
      const partenaires = (partenairesParUnion.get(ligne.id) ?? [])
        .sort((a, b) => a.position - b.position)
        .map((item) => item.personne_id)
      const enfants: LienEnfant[] = (enfantsParUnion.get(ligne.id) ?? [])
        .sort((a, b) => a.position - b.position)
        .map((item) => ({
          id: item.personne_id,
          statut: item.statut,
          detail: item.detail,
        }))
      const union: Union = {
        id: ligne.id,
        partenaires,
        nature: ligne.nature,
        statut: ligne.statut,
        detail: ligne.detail,
        ...(ligne.date !== null ? { date: ligne.date } : {}),
        ...(ligne.date_detail !== null ? { dateDetail: ligne.date_detail } : {}),
        ...(ligne.date_statut !== null ? { dateStatut: ligne.date_statut } : {}),
        ...(ligne.lieu !== null ? { lieu: ligne.lieu } : {}),
        ...(divorce !== undefined ? { divorce } : {}),
        enfants,
      }
      return union
    })

  const fratries: LienFratrie[] = [...lignes.fratries]
    .sort((a, b) => a.position - b.position)
    .map((ligne) => ({
      id: ligne.id,
      a: ligne.a,
      b: ligne.b,
      libelle: ligne.libelle,
      statut: ligne.statut,
      detail: ligne.detail,
    }))

  return {
    titre: lignes.arbre.titre,
    personnes,
    unions,
    fratries,
  }
}
