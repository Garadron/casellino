-- © 2026 Emmanuel Surace (Garadron). Uso gratuito non commerciale: vedi LICENSE e LICENZA.md.
-- The centre (Garadron, 3 December 2026): a shared space where the finished caselli of all the zones are collected,
-- with three roles (director, team leader, postman) given by codes. Only adds tables: nothing is removed.
CREATE TABLE centri (
  id TEXT PRIMARY KEY,
  nome TEXT NOT NULL,
  creato_da TEXT NOT NULL,                -- account id of the director who created it
  creato_il INTEGER NOT NULL
);

CREATE TABLE membri (
  centro_id TEXT NOT NULL REFERENCES centri(id) ON DELETE CASCADE,
  account_id TEXT NOT NULL REFERENCES account(id) ON DELETE CASCADE,
  ruolo TEXT NOT NULL,                    -- 'direttore', 'caposquadra' or 'postino'
  persona TEXT NOT NULL,                  -- the name written by who gave the code
  dal INTEGER NOT NULL,
  PRIMARY KEY (centro_id, account_id)
);
CREATE INDEX membri_account ON membri(account_id);

-- Codes XXXX-XXXX, used once, valid 7 days: only their fingerprint is kept. centro_id is empty for the code that
-- lets a director create a new centre (given by the author of Casellino).
CREATE TABLE codici (
  impronta TEXT PRIMARY KEY,
  centro_id TEXT,
  ruolo TEXT NOT NULL,
  persona TEXT NOT NULL,
  creato_da TEXT NOT NULL,
  creato_il INTEGER NOT NULL,
  scade_il INTEGER NOT NULL
);
CREATE INDEX codici_centro ON codici(centro_id);

-- The caselli sent to the centre: a copy of the work, with the correction of a team leader or director waiting for
-- the postman's choice. They stay when the account that sent them is gone: they are the file of the zone.
CREATE TABLE caselli (
  centro_id TEXT NOT NULL REFERENCES centri(id) ON DELETE CASCADE,
  id TEXT NOT NULL,                       -- the id of the work in the account of who sent it
  account_id TEXT,                        -- who sent it (empty when that account is gone)
  persona TEXT NOT NULL,
  nome TEXT NOT NULL,
  dati TEXT NOT NULL,
  versione INTEGER NOT NULL,
  inviato_il INTEGER NOT NULL,
  correzione TEXT,                        -- the corrected work, until the postman takes it or keeps his own
  nota TEXT,
  corretto_da TEXT,                       -- the name of who corrected it
  corretto_il INTEGER,
  PRIMARY KEY (centro_id, id)
);
CREATE INDEX caselli_account ON caselli(account_id);
