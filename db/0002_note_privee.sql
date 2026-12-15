CREATE TABLE IF NOT EXISTS personne_notes_privees (
  personne_id text PRIMARY KEY REFERENCES personnes(id) ON DELETE CASCADE,
  note_privee text NOT NULL
);
