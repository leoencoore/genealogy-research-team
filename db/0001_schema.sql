CREATE TABLE IF NOT EXISTS arbre (
  id integer PRIMARY KEY CHECK (id = 1),
  titre text NOT NULL
);

CREATE TABLE IF NOT EXISTS personnes (
  id text PRIMARY KEY,
  prenoms text NOT NULL,
  nom text NOT NULL,
  sexe text CHECK (sexe IN ('homme', 'femme')),
  generation integer NOT NULL CHECK (generation >= 1),
  ordre integer NOT NULL CHECK (ordre >= 1),
  role text NOT NULL,
  role_court text NOT NULL,
  statut text NOT NULL CHECK (statut IN ('prouve', 'probable', 'inconnu', 'non-precise')),
  statut_detail text NOT NULL,
  vide boolean,
  lien_sang boolean,
  naissance_present boolean NOT NULL,
  naissance_date text,
  naissance_lieu text,
  naissance_precision text CHECK (naissance_precision IN ('jour', 'annee', 'vers', 'avant', 'apres')),
  naissance_statut text CHECK (naissance_statut IN ('prouve', 'probable', 'inconnu', 'non-precise')),
  naissance_detail text,
  deces_present boolean NOT NULL,
  deces_date text,
  deces_lieu text,
  deces_precision text CHECK (deces_precision IN ('jour', 'annee', 'vers', 'avant', 'apres')),
  deces_statut text CHECK (deces_statut IN ('prouve', 'probable', 'inconnu', 'non-precise')),
  deces_detail text,
  profession text,
  repere text,
  note_vie text,
  dates_inconnues boolean,
  nom_naissance text,
  texte text NOT NULL
);

CREATE TABLE IF NOT EXISTS personne_notes (
  personne_id text NOT NULL REFERENCES personnes(id) ON DELETE CASCADE,
  position integer NOT NULL CHECK (position >= 0),
  texte text NOT NULL,
  PRIMARY KEY (personne_id, position)
);

CREATE TABLE IF NOT EXISTS personne_sources (
  personne_id text NOT NULL REFERENCES personnes(id) ON DELETE CASCADE,
  position integer NOT NULL CHECK (position >= 0),
  forme text NOT NULL CHECK (forme IN ('chaine', 'objet')),
  texte text NOT NULL,
  url text,
  vue integer CHECK (vue IS NULL OR vue >= 1),
  image text,
  PRIMARY KEY (personne_id, position)
);

CREATE TABLE IF NOT EXISTS unions (
  id text PRIMARY KEY,
  position integer NOT NULL UNIQUE CHECK (position >= 0),
  nature text NOT NULL CHECK (nature IN ('mariage', 'union', 'separes', 'hors-mariage')),
  statut text NOT NULL CHECK (statut IN ('prouve', 'probable', 'inconnu', 'non-precise', 'non-prouve')),
  detail text NOT NULL,
  date text,
  date_detail text,
  date_statut text CHECK (date_statut IN ('prouve', 'probable', 'inconnu', 'non-precise', 'non-prouve')),
  lieu text,
  divorce_present boolean NOT NULL,
  divorce_date text,
  divorce_lieu text,
  divorce_precision text CHECK (divorce_precision IN ('jour', 'annee', 'vers', 'avant', 'apres')),
  divorce_statut text CHECK (divorce_statut IN ('prouve', 'probable', 'inconnu', 'non-precise')),
  divorce_detail text
);

CREATE TABLE IF NOT EXISTS union_partenaires (
  union_id text NOT NULL REFERENCES unions(id) ON DELETE CASCADE,
  position integer NOT NULL CHECK (position IN (0, 1)),
  personne_id text NOT NULL REFERENCES personnes(id) ON DELETE CASCADE,
  PRIMARY KEY (union_id, position)
);

CREATE TABLE IF NOT EXISTS union_enfants (
  union_id text NOT NULL REFERENCES unions(id) ON DELETE CASCADE,
  position integer NOT NULL CHECK (position >= 0),
  personne_id text NOT NULL REFERENCES personnes(id) ON DELETE CASCADE,
  statut text NOT NULL CHECK (statut IN ('prouve', 'probable', 'inconnu', 'non-precise', 'non-prouve')),
  detail text NOT NULL,
  PRIMARY KEY (union_id, position)
);

CREATE TABLE IF NOT EXISTS fratries (
  id text PRIMARY KEY,
  position integer NOT NULL UNIQUE CHECK (position >= 0),
  a text NOT NULL REFERENCES personnes(id) ON DELETE CASCADE,
  b text NOT NULL REFERENCES personnes(id) ON DELETE CASCADE,
  libelle text NOT NULL,
  statut text NOT NULL CHECK (statut IN ('prouve', 'probable', 'inconnu', 'non-precise', 'non-prouve')),
  detail text NOT NULL
);

CREATE TABLE IF NOT EXISTS journal_modifications (
  id bigserial PRIMARY KEY,
  quand timestamptz NOT NULL DEFAULT now(),
  par_qui text NOT NULL,
  quoi text NOT NULL,
  details jsonb NOT NULL
);

CREATE INDEX IF NOT EXISTS journal_modifications_quand_idx ON journal_modifications (quand DESC, id DESC);
