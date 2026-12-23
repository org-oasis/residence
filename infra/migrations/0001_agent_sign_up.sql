-- What the A2A agent keeps for agents that signed up (infra/worker/signup.js).
-- A sign-up has no name, phone number, email or network address, and no token
-- is stored: the tokens are signed and only their random IDs appear here.
-- All times are in milliseconds since 1970.

CREATE TABLE sign_ups (
  id TEXT PRIMARY KEY,
  expires_at INTEGER NOT NULL
) STRICT, WITHOUT ROWID;

-- Access tokens given back before their hour was over.
CREATE TABLE revoked_tokens (
  id TEXT PRIMARY KEY,
  expires_at INTEGER NOT NULL
) STRICT, WITHOUT ROWID;

-- The end of a sign-up deletes its tasks with it.
CREATE TABLE tasks (
  id TEXT PRIMARY KEY,
  sign_up TEXT NOT NULL REFERENCES sign_ups (id) ON DELETE CASCADE,
  context TEXT NOT NULL,
  state TEXT NOT NULL,
  updated_at INTEGER NOT NULL,
  skill TEXT NOT NULL,
  arguments TEXT NOT NULL,
  answer TEXT NOT NULL
) STRICT;

CREATE INDEX tasks_by_sign_up ON tasks (sign_up, updated_at DESC, id);

-- How often something was done in the current hour or day.
CREATE TABLE uses (
  name TEXT PRIMARY KEY,
  count INTEGER NOT NULL,
  expires_at INTEGER NOT NULL
) STRICT, WITHOUT ROWID;
