-- © 2026 Emmanuel Surace (Garadron). Uso gratuito non commerciale: vedi LICENSE e LICENZA.md.
-- The tutorial opens by itself only the first time (World Rule «Parte da solo una volta sola», 8 December 2026): the
-- account remembers up to which version of the app it was seen, so a new device does not open it again.
ALTER TABLE account ADD COLUMN tutorial_visto TEXT NOT NULL DEFAULT '';
