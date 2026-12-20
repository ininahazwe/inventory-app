-- Tableau budgétaire dans le corps du mémo, destinataire verrouillé, et accès demandés.
-- Rejouable.

-- 1. Lignes de budget, figées par révision comme les pièces jointes.
CREATE TABLE IF NOT EXISTS `memo_budget_lines` (
    `id`          int NOT NULL AUTO_INCREMENT,
    `memo_id`     int NOT NULL,
    `revision_no` int NOT NULL DEFAULT 1,
    `line_no`     int NOT NULL COMMENT 'Ordre d''affichage, à partir de 1',
    `description` varchar(255)  COLLATE utf8mb4_unicode_ci NOT NULL,
    `quantity`    decimal(12,3) NOT NULL DEFAULT 1,
    `unit_cost`   decimal(14,2) NOT NULL DEFAULT 0,
    `created_at`  timestamp NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    KEY `idx_memo_budget_line` (`memo_id`,`revision_no`,`line_no`),
    CONSTRAINT `fk_memo_budget_line_memo` FOREIGN KEY (`memo_id`) REFERENCES `memos` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Détail budgétaire imprimé dans le mémo';

-- 2. Un seul destinataire au MFWA : le directeur exécutif approuve tous les mémos.
--    Les mémos déjà soumis gardent leur intitulé d'origine, qui fait partie de l'archive.
UPDATE `memos` SET `to_label` = 'Executive Director' WHERE `status` IN ('draft','returned');

-- 3. Accès au module pour les personnes désignées : déclarées au niveau Agent.
INSERT IGNORE INTO `memo_position_holders` (`position_id`, `user_email`, `holder_role`, `is_active`, `created_by`)
SELECT p.id, e.email, 'holder', 1, 'migration 2026-12-20'
FROM `memo_positions` p
JOIN (
    SELECT 'adiza@mfwa.org'   AS email UNION ALL
    SELECT 'kojo@mfwa.org'            UNION ALL
    SELECT 'daniel@mfwa.org'          UNION ALL
    SELECT 'daisy@mfwa.org'           UNION ALL
    SELECT 'richard@mfwa.org'         UNION ALL
    SELECT 'meshack@mfwa.org'
) e
WHERE p.code = 'agent';
