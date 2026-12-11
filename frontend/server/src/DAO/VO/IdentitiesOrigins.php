<?php
/** ************************************************************************ *
 *                    !ATENCION!                                             *
 *                                                                           *
 * Este codigo es generado automáticamente. Si lo modificas, tus cambios     *
 * serán reemplazados la proxima vez que se autogenere el código.            *
 *                                                                           *
 * ************************************************************************* */

namespace OmegaUp\DAO\VO;

/**
 * Value Object class for table `Identities_Origins`.
 *
 * @access public
 */
class IdentitiesOrigins extends \OmegaUp\DAO\VO\VO {
    const FIELD_NAMES = [
        'identity_id' => true,
        'origin_group_id' => true,
        'origin_team_group_id' => true,
    ];

    public function __construct(?array $data = null) {
        if (empty($data)) {
            return;
        }
        $unknownColumns = array_diff_key($data, self::FIELD_NAMES);
        if (!empty($unknownColumns)) {
            throw new \Exception(
                'Unknown columns: ' . join(', ', array_keys($unknownColumns))
            );
        }
        if (isset($data['identity_id'])) {
            $this->identity_id = intval(
                $data['identity_id']
            );
        }
        if (isset($data['origin_group_id'])) {
            $this->origin_group_id = intval(
                $data['origin_group_id']
            );
        }
        if (isset($data['origin_team_group_id'])) {
            $this->origin_team_group_id = intval(
                $data['origin_team_group_id']
            );
        }
    }

    /**
     * Id de la identidad cuyo origen se registra
     * Llave Primaria
     *
     * @var int|null
     */
    public $identity_id = null;

    /**
     * Id del grupo regular donde se creó originalmente la identidad
     *
     * @var int|null
     */
    public $origin_group_id = null;

    /**
     * Id del grupo de equipos donde se creó originalmente la identidad
     *
     * @var int|null
     */
    public $origin_team_group_id = null;
}
