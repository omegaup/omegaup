ALTER TABLE `Groups_Identities`
  MODIFY COLUMN `group_id` int NOT NULL COMMENT 'Id del grupo',
  MODIFY COLUMN `identity_id` int NOT NULL COMMENT 'Id de la identidad miembro del grupo',
  MODIFY COLUMN `share_user_information` tinyint(1) DEFAULT NULL COMMENT 'Almacena la respuesta de la identidad miembro sobre si está de acuerdo en divulgar su información.',
  MODIFY COLUMN `accept_teacher` tinyint(1) DEFAULT NULL COMMENT 'Almacena la respuesta de la identidad miembro sobre si acepta al organizador como su maestro.',
  MODIFY COLUMN `is_invited` tinyint(1) NOT NULL DEFAULT '0' COMMENT 'Indica si la identidad ingresó al grupo por invitación o mediante registro abierto',
  ALGORITHM=INSTANT;

CREATE TABLE `Identities_Origins` (
  `identity_id` int NOT NULL COMMENT 'Id de la identidad cuyo origen se registra',
  `origin_group_id` int DEFAULT NULL COMMENT 'Id del grupo regular donde se creó originalmente la identidad',
  `origin_team_group_id` int DEFAULT NULL COMMENT 'Id del grupo de equipos donde se creó originalmente la identidad',
  PRIMARY KEY (`identity_id`),
  KEY `idx_identities_origins_group_id` (`origin_group_id`),
  KEY `idx_identities_origins_team_group_id` (`origin_team_group_id`),
  CONSTRAINT `fk_io_identity_id` FOREIGN KEY (`identity_id`) REFERENCES `Identities` (`identity_id`),
  CONSTRAINT `fk_io_origin_group_id` FOREIGN KEY (`origin_group_id`) REFERENCES `Groups_` (`group_id`),
  CONSTRAINT `fk_io_origin_team_group_id` FOREIGN KEY (`origin_team_group_id`) REFERENCES `Team_Groups` (`team_group_id`),
  CONSTRAINT `chk_io_single_origin` CHECK (((`origin_group_id` IS NOT NULL) <> (`origin_team_group_id` IS NOT NULL)))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='Registra el grupo o grupo de equipos donde fue creada originalmente una identidad.';

-- Backfill team identities (`teams:<team_group_alias>:<name>`) when linked to a unique team group in `Teams`.
INSERT INTO `Identities_Origins` (`identity_id`, `origin_group_id`, `origin_team_group_id`)
SELECT
  `i`.`identity_id`,
  NULL,
  `t`.`team_group_id`
FROM `Identities` AS `i`
INNER JOIN `Teams` AS `t` ON `t`.`identity_id` = `i`.`identity_id`
INNER JOIN `Team_Groups` AS `tg` ON `tg`.`team_group_id` = `t`.`team_group_id`
WHERE `i`.`user_id` IS NULL
  AND LOCATE(_utf8mb4':' COLLATE utf8mb4_unicode_ci, CONVERT(`i`.`username` USING utf8mb4) COLLATE utf8mb4_unicode_ci) > 0
  AND LOCATE(
    _utf8mb4':' COLLATE utf8mb4_unicode_ci,
    CONVERT(`i`.`username` USING utf8mb4) COLLATE utf8mb4_unicode_ci,
    LOCATE(_utf8mb4':' COLLATE utf8mb4_unicode_ci, CONVERT(`i`.`username` USING utf8mb4) COLLATE utf8mb4_unicode_ci) + 1
  ) > 0
  AND LOCATE(
    _utf8mb4':' COLLATE utf8mb4_unicode_ci,
    CONVERT(`i`.`username` USING utf8mb4) COLLATE utf8mb4_unicode_ci,
    LOCATE(
      _utf8mb4':' COLLATE utf8mb4_unicode_ci,
      CONVERT(`i`.`username` USING utf8mb4) COLLATE utf8mb4_unicode_ci,
      LOCATE(_utf8mb4':' COLLATE utf8mb4_unicode_ci, CONVERT(`i`.`username` USING utf8mb4) COLLATE utf8mb4_unicode_ci) + 1
    ) + 1
  ) = 0
  AND SUBSTRING_INDEX(CONVERT(`i`.`username` USING utf8mb4) COLLATE utf8mb4_unicode_ci, _utf8mb4':' COLLATE utf8mb4_unicode_ci, 1) = _utf8mb4'teams' COLLATE utf8mb4_unicode_ci
  AND SUBSTRING_INDEX(
    SUBSTRING_INDEX(CONVERT(`i`.`username` USING utf8mb4) COLLATE utf8mb4_unicode_ci, _utf8mb4':' COLLATE utf8mb4_unicode_ci, 2),
    _utf8mb4':' COLLATE utf8mb4_unicode_ci,
    -1
  ) = CONVERT(`tg`.`alias` USING utf8mb4) COLLATE utf8mb4_unicode_ci
  AND NOT EXISTS (
    SELECT 1
    FROM `Teams` AS `t2`
    WHERE `t2`.`identity_id` = `i`.`identity_id`
      AND `t2`.`team_group_id` <> `t`.`team_group_id`
  )
  AND NOT EXISTS (
    SELECT 1
    FROM `Identities_Origins` AS `io`
    WHERE `io`.`identity_id` = `i`.`identity_id`
  );

-- Backfill regular group identities (`<group_alias>:<name>`) only when the prefix uniquely identifies a regular group with membership evidence and no colliding team group alias.
INSERT INTO `Identities_Origins` (`identity_id`, `origin_group_id`, `origin_team_group_id`)
SELECT
  `i`.`identity_id`,
  `g`.`group_id`,
  NULL
FROM `Identities` AS `i`
INNER JOIN `Groups_Identities` AS `gi` ON `gi`.`identity_id` = `i`.`identity_id`
INNER JOIN `Groups_` AS `g` ON `g`.`group_id` = `gi`.`group_id`
WHERE `i`.`user_id` IS NULL
  AND LOCATE(_utf8mb4':' COLLATE utf8mb4_unicode_ci, CONVERT(`i`.`username` USING utf8mb4) COLLATE utf8mb4_unicode_ci) > 0
  AND LOCATE(
    _utf8mb4':' COLLATE utf8mb4_unicode_ci,
    CONVERT(`i`.`username` USING utf8mb4) COLLATE utf8mb4_unicode_ci,
    LOCATE(_utf8mb4':' COLLATE utf8mb4_unicode_ci, CONVERT(`i`.`username` USING utf8mb4) COLLATE utf8mb4_unicode_ci) + 1
  ) = 0
  AND SUBSTRING_INDEX(CONVERT(`i`.`username` USING utf8mb4) COLLATE utf8mb4_unicode_ci, _utf8mb4':' COLLATE utf8mb4_unicode_ci, 1) = CONVERT(`g`.`alias` USING utf8mb4) COLLATE utf8mb4_unicode_ci
  AND NOT EXISTS (
    SELECT 1
    FROM `Team_Groups` AS `tg`
    WHERE CONVERT(`tg`.`alias` USING utf8mb4) COLLATE utf8mb4_unicode_ci = SUBSTRING_INDEX(CONVERT(`i`.`username` USING utf8mb4) COLLATE utf8mb4_unicode_ci, _utf8mb4':' COLLATE utf8mb4_unicode_ci, 1)
  )
  AND NOT EXISTS (
    SELECT 1
    FROM `Teams` AS `t`
    WHERE `t`.`identity_id` = `i`.`identity_id`
  )
  AND NOT EXISTS (
    SELECT 1
    FROM `Identities_Origins` AS `io`
    WHERE `io`.`identity_id` = `i`.`identity_id`
  );

-- Backfill team-group member identities (`<team_group_alias>:<name>`) only when the prefix uniquely identifies a team group with membership evidence and no colliding regular group alias.
INSERT INTO `Identities_Origins` (`identity_id`, `origin_group_id`, `origin_team_group_id`)
SELECT
  `i`.`identity_id`,
  NULL,
  `tg`.`team_group_id`
FROM `Identities` AS `i`
INNER JOIN `Team_Groups` AS `tg`
  ON SUBSTRING_INDEX(CONVERT(`i`.`username` USING utf8mb4) COLLATE utf8mb4_unicode_ci, _utf8mb4':' COLLATE utf8mb4_unicode_ci, 1) = CONVERT(`tg`.`alias` USING utf8mb4) COLLATE utf8mb4_unicode_ci
WHERE `i`.`user_id` IS NULL
  AND LOCATE(_utf8mb4':' COLLATE utf8mb4_unicode_ci, CONVERT(`i`.`username` USING utf8mb4) COLLATE utf8mb4_unicode_ci) > 0
  AND LOCATE(
    _utf8mb4':' COLLATE utf8mb4_unicode_ci,
    CONVERT(`i`.`username` USING utf8mb4) COLLATE utf8mb4_unicode_ci,
    LOCATE(_utf8mb4':' COLLATE utf8mb4_unicode_ci, CONVERT(`i`.`username` USING utf8mb4) COLLATE utf8mb4_unicode_ci) + 1
  ) = 0
  AND EXISTS (
    SELECT 1
    FROM `Team_Users` AS `tu`
    INNER JOIN `Teams` AS `t` ON `t`.`team_id` = `tu`.`team_id`
    WHERE `tu`.`identity_id` = `i`.`identity_id`
      AND `t`.`team_group_id` = `tg`.`team_group_id`
  )
  AND NOT EXISTS (
    SELECT 1
    FROM `Groups_` AS `g`
    WHERE CONVERT(`g`.`alias` USING utf8mb4) COLLATE utf8mb4_unicode_ci = SUBSTRING_INDEX(CONVERT(`i`.`username` USING utf8mb4) COLLATE utf8mb4_unicode_ci, _utf8mb4':' COLLATE utf8mb4_unicode_ci, 1)
  )
  AND NOT EXISTS (
    SELECT 1
    FROM `Teams` AS `t`
    WHERE `t`.`identity_id` = `i`.`identity_id`
  )
  AND NOT EXISTS (
    SELECT 1
    FROM `Identities_Origins` AS `io`
    WHERE `io`.`identity_id` = `i`.`identity_id`
  );
