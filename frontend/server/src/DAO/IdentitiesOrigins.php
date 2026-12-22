<?php

namespace OmegaUp\DAO;

/**
 * IdentitiesOrigins Data Access Object (DAO).
 *
 * Esta clase contiene toda la manipulacion de bases de datos que se necesita
 * para almacenar de forma permanente y recuperar instancias de objetos
 * {@link \OmegaUp\DAO\VO\IdentitiesOrigins}.
 *
 * @access public
 */
class IdentitiesOrigins extends \OmegaUp\DAO\Base\IdentitiesOrigins {
    /**
     * Records a regular group as the creation origin of an identity.
     *
     * Raises a DatabaseOperationException if an origin already exists.
     */
    public static function recordGroupOrigin(
        int $identityId,
        int $groupId
    ): void {
        $sql = '
            INSERT INTO
                Identities_Origins (
                    identity_id,
                    origin_group_id,
                    origin_team_group_id
                )
            VALUES (
                ?,
                ?,
                NULL
            );';
        \OmegaUp\MySQLConnection::getInstance()->Execute(
            $sql,
            [$identityId, $groupId]
        );
    }

    /**
     * Records a team group as the creation origin of an identity.
     *
     * Raises a DatabaseOperationException if an origin already exists.
     */
    public static function recordTeamGroupOrigin(
        int $identityId,
        int $teamGroupId
    ): void {
        $sql = '
            INSERT INTO
                Identities_Origins (
                    identity_id,
                    origin_group_id,
                    origin_team_group_id
                )
            VALUES (
                ?,
                NULL,
                ?
            );';
        \OmegaUp\MySQLConnection::getInstance()->Execute(
            $sql,
            [$identityId, $teamGroupId]
        );
    }

    /**
     * Returns whether $identityId was originally created inside $groupId.
     */
    public static function isOriginIdentityInGroup(
        int $identityId,
        int $groupId
    ): bool {
        $sql = '
            SELECT
                COUNT(*)
            FROM
                Identities_Origins
            WHERE
                identity_id = ?
                AND origin_group_id = ?;';
        /** @var int */
        $count = \OmegaUp\MySQLConnection::getInstance()->GetOne(
            $sql,
            [$identityId, $groupId]
        );
        return $count > 0;
    }

    /**
     * Returns whether $identityId was originally created inside $teamGroupId.
     */
    public static function isOriginIdentityInTeamGroup(
        int $identityId,
        int $teamGroupId
    ): bool {
        $sql = '
            SELECT
                COUNT(*)
            FROM
                Identities_Origins
            WHERE
                identity_id = ?
                AND origin_team_group_id = ?;';
        /** @var int */
        $count = \OmegaUp\MySQLConnection::getInstance()->GetOne(
            $sql,
            [$identityId, $teamGroupId]
        );
        return $count > 0;
    }
}
