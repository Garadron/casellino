-- © 2026 Emmanuel Surace (Garadron). Uso gratuito non commerciale: vedi LICENSE e LICENZA.md.
-- The postman decides (Garadron, 3 December 2026): the director and the team leaders usually ask for a change with a
-- message; they correct by themselves only to help, or prepare a casello for a zone without a postman, which the
-- postman who arrives takes. Only adds columns: nothing is removed.
ALTER TABLE caselli ADD COLUMN richiesta TEXT;          -- the change asked, in words
ALTER TABLE caselli ADD COLUMN richiesto_da TEXT;
ALTER TABLE caselli ADD COLUMN richiesto_il INTEGER;
ALTER TABLE caselli ADD COLUMN libera INTEGER NOT NULL DEFAULT 0;   -- 1: a zone prepared for who arrives
