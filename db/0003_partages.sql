CREATE TABLE IF NOT EXISTS invitations (
  id text PRIMARY KEY,
  nom text NOT NULL,
  cote text NOT NULL CHECK (cote IN ('paternel', 'maternel')),
  token_hash text NOT NULL UNIQUE,
  code_hash text NOT NULL,
  code_sel text NOT NULL,
  cree_le timestamptz NOT NULL DEFAULT now(),
  revoquee_le timestamptz,
  essais integer NOT NULL DEFAULT 0 CHECK (essais >= 0),
  debut_essais timestamptz
);

CREATE TABLE IF NOT EXISTS sessions_invitees (
  id text PRIMARY KEY,
  invitation_id text NOT NULL REFERENCES invitations(id) ON DELETE CASCADE,
  jeton_hash text NOT NULL UNIQUE,
  cree_le timestamptz NOT NULL DEFAULT now(),
  expiration timestamptz NOT NULL
);

CREATE INDEX IF NOT EXISTS sessions_invitees_invitation_idx ON sessions_invitees (invitation_id);
