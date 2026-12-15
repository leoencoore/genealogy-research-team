"use client"

import Link from "next/link"
import { CarteSource } from "@/components/CarteSource"
import { IconeFermer } from "@/components/Icones"
import { Info } from "@/components/Info"
import { explicationStatut, libelleGeneration, libelleStatut, nomComplet } from "@/lib/afficher"
import { CONFIG_FAMILLE } from "@/lib/config-famille"
import { composerFiche, type LigneLien, type RubriqueLiens } from "@/lib/fiche"
import { departementsConnus } from "@/lib/lieux"
import type { Arbre, Personne } from "@/lib/types"

function BlocLiens({
  titre,
  rubrique,
  onChoisir,
}: {
  titre: string
  rubrique: RubriqueLiens
  onChoisir: (id: string) => void
}) {
  return (
    <section className="fiche-section">
      <h3 className="fiche-rubrique-titre">{titre}</h3>
      {rubrique.lignes.length === 0 ? (
        <p className="fiche-vide">{rubrique.vide}</p>
      ) : (
        rubrique.lignes.map((ligne, idx) => (
          <LigneRelation key={idx} ligne={ligne} onChoisir={onChoisir} />
        ))
      )}
      {rubrique.precisions.length > 0 && (
        <ul className="fiche-precisions">
          {rubrique.precisions.map((p, i) => (
            <li key={i}>{p}</li>
          ))}
        </ul>
      )}
    </section>
  )
}

function LigneRelation({
  ligne,
  onChoisir,
}: {
  ligne: LigneLien
  onChoisir: (id: string) => void
}) {
  return (
    <div>
      <p className="fiche-ligne">
        {ligne.avant ? `${ligne.avant} ` : ""}
        {ligne.personne ? (
          <button
            type="button"
            className="lien-personne"
            onClick={() => onChoisir(ligne.personne!.id)}
          >
            {ligne.personne.nom}
          </button>
        ) : (
          <span>{ligne.inconnu}</span>
        )}
        {ligne.complement}
        {ligne.apres ? ` ${ligne.apres}` : ""}
        {ligne.avec ? (
          <>
            {" (avec "}
            {ligne.avec.id ? (
              <button
                type="button"
                className="lien-personne"
                onClick={() => onChoisir(ligne.avec!.id)}
              >
                {ligne.avec.nom}
              </button>
            ) : (
              <span>{ligne.avec.nom}</span>
            )}
            {")"}
          </>
        ) : null}
        {ligne.statut && ligne.statut !== "prouve" && (
          <span
            className="badge-statut"
            data-statut={ligne.statut}
            style={{ marginLeft: "0.45rem", fontSize: "0.7rem" }}
          >
            {libelleStatut(ligne.statut)}
          </span>
        )}
      </p>
      {ligne.precisions.length > 0 && (
        <ul className="fiche-precisions">
          {ligne.precisions.map((p, i) => (
            <li key={i}>{p}</li>
          ))}
        </ul>
      )}
    </div>
  )
}

export function Panneau({
  arbre,
  personne,
  notePrivee,
  brancheActive,
  onBasculerBranche,
  onChoisirPersonne,
  onFermer,
}: {
  arbre: Arbre
  personne: Personne
  notePrivee?: string | null
  brancheActive?: boolean
  onBasculerBranche?: () => void
  onChoisirPersonne: (id: string) => void
  onFermer: () => void
}) {
  const connus = departementsConnus(arbre)
  const fiche = composerFiche(arbre, personne, connus)
  const racine = arbre.personnes.find((p) => p.generation === 1 && !p.vide)
  const prenomRacine = racine?.prenoms?.split(/\s+/)[0] || CONFIG_FAMILLE.prenomRacine

  return (
    <article className="panneau-fiche" aria-label={`Fiche de ${nomComplet(personne)}`}>
      <header className="panneau-entete">
        <div style={{ minWidth: 0 }}>
          <h2 className="panneau-titre">{nomComplet(personne)}</h2>
          {personne.nomNaissance && personne.nomNaissance !== personne.nom && (
            <p className="panneau-soustitre">née {personne.nomNaissance}</p>
          )}
          <div className="panneau-badges">
            <span className="badge-statut" data-statut={personne.statut}>
              {libelleStatut(personne.statut)}
              <Info label={`Statut ${libelleStatut(personne.statut)}`}>
                {explicationStatut(personne.statut)}
              </Info>
            </span>
            <span className="badge-secondaire">{libelleGeneration(personne.generation)}</span>
            {personne.lienSang === false && (
              <span className="badge-secondaire">Sans lien de sang avec {prenomRacine}</span>
            )}
          </div>
        </div>

        <button
          type="button"
          className="panneau-fermer"
          aria-label="Fermer la fiche"
          onClick={onFermer}
        >
          <IconeFermer taille={15} />
        </button>
      </header>

      <div className="panneau-corps">
        {onBasculerBranche && !personne.vide && (
          <div className="panneau-actions-rapides">
            <button
              type="button"
              className="bouton-fiche"
              data-actif={brancheActive ? "true" : "false"}
              onClick={onBasculerBranche}
            >
              {brancheActive ? "Quitter la branche isolée" : "Isoler cette branche"}
            </button>
            <Link href={`/carte?personne=${encodeURIComponent(personne.id)}`} className="bouton-fiche">
              Voir sur la carte
            </Link>
          </div>
        )}

        {notePrivee && (
          <div className="note-privee-encart">
            <span className="note-privee-titre">Note personnelle du propriétaire</span>
            <span>{notePrivee}</span>
          </div>
        )}

        {(fiche.precisionsNom.length > 0 || fiche.precisionsStatut.length > 0) && (
          <ul className="fiche-precisions" style={{ marginBottom: "0.75rem" }}>
            {[...fiche.precisionsNom, ...fiche.precisionsStatut].map((p, i) => (
              <li key={i}>{p}</li>
            ))}
          </ul>
        )}

        <section className="fiche-section">
          <h3 className="fiche-rubrique-titre">Naissance</h3>
          <p className="fiche-ligne">{fiche.naissance.texte}</p>
          {fiche.naissance.precisions.length > 0 && (
            <ul className="fiche-precisions">
              {fiche.naissance.precisions.map((p, i) => (
                <li key={i}>{p}</li>
              ))}
            </ul>
          )}
        </section>

        <section className="fiche-section">
          <h3 className="fiche-rubrique-titre">Décès</h3>
          <p className="fiche-ligne">{fiche.deces.texte}</p>
          {fiche.deces.precisions.length > 0 && (
            <ul className="fiche-precisions">
              {fiche.deces.precisions.map((p, i) => (
                <li key={i}>{p}</li>
              ))}
            </ul>
          )}
        </section>

        {fiche.profession && (
          <section className="fiche-section">
            <h3 className="fiche-rubrique-titre">Profession</h3>
            <p className="fiche-ligne">{fiche.profession.texte}</p>
            {fiche.profession.precisions.length > 0 && (
              <ul className="fiche-precisions">
                {fiche.profession.precisions.map((p, i) => (
                  <li key={i}>{p}</li>
                ))}
              </ul>
            )}
          </section>
        )}

        <BlocLiens titre="Unions" rubrique={fiche.unions} onChoisir={onChoisirPersonne} />
        <BlocLiens titre="Parents" rubrique={fiche.parents} onChoisir={onChoisirPersonne} />
        <BlocLiens titre="Enfants" rubrique={fiche.enfants} onChoisir={onChoisirPersonne} />
        <BlocLiens titre="Fratrie" rubrique={fiche.fratrie} onChoisir={onChoisirPersonne} />

        <section className="fiche-section">
          <h3 className="fiche-rubrique-titre">Sources d&apos;archives ({fiche.sources.length})</h3>
          {fiche.sources.length === 0 ? (
            <p className="fiche-vide">aucun acte d&apos;archive rattaché pour le moment</p>
          ) : (
            <ul className="liste-sources">
              {fiche.sources.map((src, i) => (
                <li key={i}>
                  <CarteSource source={src} />
                </li>
              ))}
            </ul>
          )}
        </section>

        {fiche.notes.length > 0 && (
          <section className="fiche-section">
            <h3 className="fiche-rubrique-titre">Notes</h3>
            <ul className="fiche-precisions">
              {fiche.notes.map((n, i) => (
                <li key={i}>{n}</li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </article>
  )
}
