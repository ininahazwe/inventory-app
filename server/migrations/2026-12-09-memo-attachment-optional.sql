-- Pièce jointe facultative par défaut : le type « Request for funds » l'exigeait à la soumission.
-- Un admin peut la réactiver par type (Memo administration > Types & chains > « Attachment required »).
-- Rejouable.
UPDATE memo_types SET requires_attachment = 0 WHERE code = 'funds_request';
