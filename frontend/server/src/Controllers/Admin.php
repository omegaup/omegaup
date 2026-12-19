<?php

 namespace OmegaUp\Controllers;

 /**
  * Admin Controller
  *
  * @psalm-type MaintenanceMessage=array{message: string, type: string}
  * @psalm-type MessageLanguages=array{es: string, en: string, pt: string}
  * @psalm-type PredefinedTemplate=array{id: string, title: MessageLanguages, message: MessageLanguages, type: string}
  * @psalm-type MaintenanceModeStatus=array{enabled: bool, message_es: null|string, message_en: null|string, message_pt: null|string, type: string}
  * @psalm-type CronJob=array{name: string, description: null|string, schedule: null|string, enabled: bool}
  * @psalm-type CronRunPhase=array{phase: string, status: string, duration: float, error_class: null|string}
  * @psalm-type CronRun=array{run_id: int, name: string, hostname: null|string, status: string, started_at: \OmegaUp\Timestamp|null, finished_at: \OmegaUp\Timestamp|null, duration_seconds: float|null, rows_affected: int|null, phases: list<CronRunPhase>, error_text: null|string}
  * @psalm-type ProblemHealthFinding=array{problem_id: int, alias: string, title: string, check_type: string, severity: string, detail: null|string, first_detected_at: \OmegaUp\Timestamp}
  * @psalm-type RecommendationModelRun=array{model_run_id: int, map_score: float, dataset_size: int, rng_seed: int|null, output_path: null|string, published: bool, skip_reason: null|string, created_at: \OmegaUp\Timestamp}
  * @psalm-type CertificateSignerHistoryEntry=array{effectiveFrom: int, name: string, recordedAt: int, recordedBy: int}
  * @psalm-type CronsDetailsPayload=array{jobs: list<CronJob>, runs: list<CronRun>, problemHealthFindings: list<ProblemHealthFinding>, recommendationModelRuns: list<RecommendationModelRun>}
  * @psalm-type OperationsDashboardPayload=array{accessLevel: string, maintenanceMode: MaintenanceModeStatus, maintenancePredefinedTemplates: list<PredefinedTemplate>}
  * @psalm-type RoleSummary=array{role_id: int, name: string, description: string, users_count: int, groups_count: int, permissions_count: int}
  * @psalm-type RolesCatalogPayload=array{accessLevel: string, roles: list<RoleSummary>}
  * @psalm-type RolePermission=array{permission_id: int, name: string, resource_type: string, description: string}
  * @psalm-type RoleDetails=array{role: RoleSummary, permissions: list<RolePermission>}
  * @psalm-type RoleAssignment=array{name: string, acl_id: int, resource_type: string, resource_alias: null|string}
  * @psalm-type RoleAssignmentsResponse=array{assignments: list<RoleAssignment>, total_rows: int}
  */
class Admin extends \OmegaUp\Controllers\Controller {
    const MAINTENANCE_MESSAGE_ES_KEY = 'maintenance_message_es';
    const MAINTENANCE_MESSAGE_EN_KEY = 'maintenance_message_en';
    const MAINTENANCE_MESSAGE_PT_KEY = 'maintenance_message_pt';
    const MAINTENANCE_ENABLED_KEY = 'maintenance_enabled';
    const MAINTENANCE_MESSAGE_TYPE_KEY = 'maintenance_message_type';
    const CERTIFICATE_SIGNER_HISTORY_KEY = 'certificate_signer_history';

    const INFO = 0;
    const WARNING = 1;
    const ERROR = 2;

    const MAINTENANCE_MESSAGE_TYPES = [
        'info',
        'warning',
        'danger',
    ];

    const CRON_RUNS_LIMIT = 50;
    const PROBLEM_HEALTH_FINDINGS_LIMIT = 50;
    const RECOMMENDATION_MODEL_RUNS_LIMIT = 20;
    const ROLE_ASSIGNMENTS_PAGE_SIZE = 20;
    const ROLE_ASSIGNMENTS_MAX_PAGE_SIZE = 100;

    /**
     * Get stats for an overall platform report.
     *
     * @return array{report: array{acceptedSubmissions: int, activeSchools: int, activeUsers: array<string, int>, courses: int, omiCourse: array{attemptedUsers: int, completedUsers: int, passedUsers: int}}}
     *
     * @omegaup-request-param int|null $end_time
     * @omegaup-request-param int|null $start_time
     */
    public static function apiPlatformReportStats(\OmegaUp\Request $r): array {
        \OmegaUp\Controllers\Controller::ensureNotInLockdown();

        $r->ensureMainUserIdentity();
        if (!\OmegaUp\Authorization::isSystemAdmin($r->identity)) {
            throw new \OmegaUp\Exceptions\ForbiddenAccessException();
        }

        \OmegaUp\Validators::validateOptionalNumber(
            $r['start_time'],
            'start_time'
        );
        \OmegaUp\Validators::validateOptionalNumber($r['end_time'], 'end_time');

        $startTime = empty($r['start_time']) ?
            strtotime('first day of this January') :
            intval($r['start_time']);
        $endTime = empty($r['end_time']) ?
            \OmegaUp\Time::get() :
            intval($r['end_time']);

        return [
            'report' => [
                'activeUsers' => array_merge(...array_map(
                    /**
                     * @param array{gender: string, users: int} $row
                     * @return array<string, int>
                     */
                    fn (array $row) => [$row['gender'] => $row['users']],
                    \OmegaUp\DAO\Identities::countActiveUsersByGender(
                        $startTime,
                        $endTime
                    )
                )),
                'acceptedSubmissions' => \OmegaUp\DAO\Submissions::countAcceptedSubmissions(
                    $startTime,
                    $endTime
                ),
                'activeSchools' => \OmegaUp\DAO\Schools::countActiveSchools(
                    $startTime,
                    $endTime
                ),
                'courses' => \OmegaUp\DAO\Courses::countCourses(
                    $startTime,
                    $endTime
                ),
                'omiCourse' => [
                    'attemptedUsers' => \OmegaUp\DAO\Courses::countAttemptedIdentities(
                        'Curso-OMI',
                        $startTime,
                        $endTime
                    ),
                    'passedUsers' => \OmegaUp\DAO\Courses::countCompletedIdentities(
                        'Curso-OMI',
                        0.7,
                        $startTime,
                        $endTime
                    ),
                    'completedUsers' => \OmegaUp\DAO\Courses::countCompletedIdentities(
                        'Curso-OMI',
                        1.0,
                        $startTime,
                        $endTime
                    ),
                ],
            ],
        ];
    }

    /**
     * Set maintenance mode
     *
     * @omegaup-request-param null|string $message_es
     * @omegaup-request-param null|string $message_en
     * @omegaup-request-param null|string $message_pt
     * @omegaup-request-param null|bool $enabled
     * @omegaup-request-param null|string $type
     *
     * @return array{status: string}
     */
    public static function apiSetMaintenanceMode(\OmegaUp\Request $r): array {
        $r->ensureIdentity();

        if (!\OmegaUp\Authorization::isSupportTeamMember($r->identity)) {
            throw new \OmegaUp\Exceptions\ForbiddenAccessException();
        }

        $enabled = $r->ensureOptionalBool('enabled') ?? false;
        $messageEs = $r->ensureOptionalString('message_es') ?? '';
        $messageEn = $r->ensureOptionalString('message_en') ?? '';
        $messagePt = $r->ensureOptionalString('message_pt') ?? '';
        $type = $r->ensureOptionalEnum(
            'type',
            self::MAINTENANCE_MESSAGE_TYPES
        ) ?? self::MAINTENANCE_MESSAGE_TYPES[self::INFO];

        try {
            \OmegaUp\DAO\DAO::transBegin();
            \OmegaUp\DAO\SystemSettings::setBooleanSetting(
                self::MAINTENANCE_ENABLED_KEY,
                $enabled,
                invalidateCache: false
            );
            if ($enabled) {
                \OmegaUp\DAO\SystemSettings::setStringSetting(
                    self::MAINTENANCE_MESSAGE_ES_KEY,
                    $messageEs,
                    invalidateCache: false
                );
                \OmegaUp\DAO\SystemSettings::setStringSetting(
                    self::MAINTENANCE_MESSAGE_EN_KEY,
                    $messageEn,
                    invalidateCache: false
                );
                \OmegaUp\DAO\SystemSettings::setStringSetting(
                    self::MAINTENANCE_MESSAGE_PT_KEY,
                    $messagePt,
                    invalidateCache: false
                );
                \OmegaUp\DAO\SystemSettings::setStringSetting(
                    self::MAINTENANCE_MESSAGE_TYPE_KEY,
                    $type,
                    invalidateCache: false
                );
            } else {
                \OmegaUp\DAO\SystemSettings::setStringSetting(
                    self::MAINTENANCE_MESSAGE_ES_KEY,
                    '',
                    invalidateCache: false
                );
                \OmegaUp\DAO\SystemSettings::setStringSetting(
                    self::MAINTENANCE_MESSAGE_EN_KEY,
                    '',
                    invalidateCache: false
                );
                \OmegaUp\DAO\SystemSettings::setStringSetting(
                    self::MAINTENANCE_MESSAGE_PT_KEY,
                    '',
                    invalidateCache: false
                );
                \OmegaUp\DAO\SystemSettings::setStringSetting(
                    self::MAINTENANCE_MESSAGE_TYPE_KEY,
                    self::MAINTENANCE_MESSAGE_TYPES[self::INFO],
                    invalidateCache: false
                );
            }
            \OmegaUp\DAO\DAO::transEnd();
        } catch (\Exception $e) {
            \OmegaUp\DAO\DAO::transRollback();
            throw $e;
        }

        \OmegaUp\DAO\SystemSettings::invalidateCache(
            self::MAINTENANCE_ENABLED_KEY,
            self::MAINTENANCE_MESSAGE_ES_KEY,
            self::MAINTENANCE_MESSAGE_EN_KEY,
            self::MAINTENANCE_MESSAGE_PT_KEY,
            self::MAINTENANCE_MESSAGE_TYPE_KEY
        );
        return ['status' => 'ok'];
    }

    /**
     * Get maintenance mode status
     *
     * @return MaintenanceModeStatus
     */
    public static function apiGetMaintenanceMode(\OmegaUp\Request $r) {
        $r->ensureIdentity();

        if (!\OmegaUp\Authorization::isSupportTeamMember($r->identity)) {
            throw new \OmegaUp\Exceptions\ForbiddenAccessException();
        }

        return self::getMaintenanceModeStatus();
    }

    /**
     * Get the message type from system settings
     *
     * @return string
     */
    private static function getMessageTypeFromSettings(): string {
        $messageType = \OmegaUp\DAO\SystemSettings::getStringSetting(
            self::MAINTENANCE_MESSAGE_TYPE_KEY,
            self::MAINTENANCE_MESSAGE_TYPES[self::INFO]
        );
        return in_array(
            $messageType,
            self::MAINTENANCE_MESSAGE_TYPES,
            strict: true
        ) ? $messageType : self::MAINTENANCE_MESSAGE_TYPES[self::INFO];
    }

    /**
     * Get maintenance mode status
     *
     * @return MaintenanceModeStatus
     */
    public static function getMaintenanceModeStatus(): array {
        $enabled = \OmegaUp\DAO\SystemSettings::getBooleanSetting(
            self::MAINTENANCE_ENABLED_KEY,
            false
        );
        $messageEs = \OmegaUp\DAO\SystemSettings::getStringSetting(
            self::MAINTENANCE_MESSAGE_ES_KEY
        );
        $messageEn = \OmegaUp\DAO\SystemSettings::getStringSetting(
            self::MAINTENANCE_MESSAGE_EN_KEY
        );
        $messagePt = \OmegaUp\DAO\SystemSettings::getStringSetting(
            self::MAINTENANCE_MESSAGE_PT_KEY
        );

        $type = self::getMessageTypeFromSettings();

        return [
            'enabled' => $enabled,
            'message_es' => $messageEs,
            'message_en' => $messageEn,
            'message_pt' => $messagePt,
            'type' => $type,
        ];
    }

    /**
     * Get predefined maintenance templates for public display
     *
     * @return list<PredefinedTemplate>
     */
    public static function getMaintenancePredefinedTemplates(): array {
        return [
            [
                'id' => 'scheduled_maintenance',
                'title' => [
                    'es' => 'Mantenimiento programado',
                    'en' => 'Scheduled Maintenance',
                    'pt' => 'Manutenção Programada',
                ],
                'message' => [
                    'es' => 'Estamos realizando mantenimiento programado. Esperamos volver a estar en línea pronto. Gracias por tu paciencia.',
                    'en' => 'We are performing scheduled maintenance. We expect to be back online soon. Thank you for your patience.',
                    'pt' => 'Estamos realizando manutenção programada. Esperamos voltar a ficar online em breve. Obrigado pela sua paciência.',
                ],
                'type' => self::MAINTENANCE_MESSAGE_TYPES[self::INFO],
            ],
            [
                'id' => 'grader_unavailable',
                'title' => [
                    'es' => 'Sistema de evaluación temporalmente no disponible',
                    'en' => 'Grader system temporarily unavailable',
                    'pt' => 'Sistema de avaliação temporariamente indisponível',
                ],
                'message' => [
                    'es' => 'Nuestro equipo técnico ha sido notificado.<br />Por favor, guarda tu código localmente y vuelve a intentarlo más tarde. Gracias por tu comprensión.',
                    'en' => 'Our technical team has been notified.<br />Please save your code locally and try again later. Thank you for your understanding.',
                    'pt' => 'Nossa equipe técnica foi notificada.<br />Por favor, salve seu código localmente e tente novamente mais tarde. Obrigado pela sua compreensão.',
                ],
                'type' => self::MAINTENANCE_MESSAGE_TYPES[self::WARNING],
            ],
            [
                'id' => 'service_unavailable',
                'title' => [
                    'es' => 'Servicio temporalmente no disponible',
                    'en' => 'Service temporarily unavailable',
                    'pt' => 'Serviço temporariamente indisponível',
                ],
                'message' => [
                    'es' => 'Estamos experimentando problemas técnicos con nuestros proveedores de infraestructura.',
                    'en' => 'We are experiencing technical issues with our infrastructure providers.',
                    'pt' => 'Estamos enfrentando problemas técnicos com nossos provedores de infraestrutura.',
                ],
                'type' => self::MAINTENANCE_MESSAGE_TYPES[self::ERROR],
            ]
        ];
    }

    /**
     * Get maintenance message for public display in specific language
     *
     * @param null|string $lang Language code (es, en, pt). If null, defaults to Spanish.
     * @return null|MaintenanceMessage
     */
    public static function getMaintenanceMessage(?string $lang = null): ?array {
        $status = self::getMaintenanceModeStatus();

        if (!$status['enabled']) {
            return null;
        }

        // Select message based on language
        $message = '';
        if ($lang === 'en' || $lang === 'pseudo') {
            $message = $status['message_en'] ?? '';
        } elseif ($lang === 'pt') {
            $message = $status['message_pt'] ?? '';
        } else {
            // Default to Spanish
            $message = $status['message_es'] ?? '';
        }

        return [
            'message' => $message,
            'type' => $status['type'],
        ];
    }

    /**
     * @return list<CertificateSignerHistoryEntry>
     */
    private static function getCertificateSignerHistory(): array {
        $history = json_decode(
            \OmegaUp\DAO\SystemSettings::getStringSetting(
                self::CERTIFICATE_SIGNER_HISTORY_KEY,
                '{"version":1,"entries":[]}'
            ),
            associative: true
        );
        if (
            !is_array($history) ||
            ($history['version'] ?? null) !== 1 ||
            !isset($history['entries']) ||
            !is_array($history['entries']) ||
            !array_is_list($history['entries'])
        ) {
            return [];
        }

        $entries = [];
        foreach ($history['entries'] as $entry) {
            if (
                !is_array($entry) ||
                !is_int($entry['effectiveFrom'] ?? null) ||
                !is_string($entry['name'] ?? null) ||
                !is_int($entry['recordedAt'] ?? null) ||
                !is_int($entry['recordedBy'] ?? null)
            ) {
                return [];
            }
            $entries[] = [
                'effectiveFrom' => intval($entry['effectiveFrom']),
                'name' => strval($entry['name']),
                'recordedAt' => intval($entry['recordedAt']),
                'recordedBy' => intval($entry['recordedBy']),
            ];
        }
        return $entries;
    }

    /**
     * Gets the current system settings. Only available to system admins.
     *
     * @return array{settings: array{certificateSignerHistory: list<CertificateSignerHistoryEntry>, ephemeralGraderEnabled: bool}, status: string}
     */
    public static function apiGetSystemSettings(\OmegaUp\Request $r): array {
        $r->ensureMainUserIdentity();
        if (!\OmegaUp\Authorization::isSystemAdmin($r->identity)) {
            throw new \OmegaUp\Exceptions\ForbiddenAccessException();
        }

        return [
            'status' => 'ok',
            'settings' => [
                'certificateSignerHistory' => self::getCertificateSignerHistory(),
                'ephemeralGraderEnabled' => \OmegaUp\DAO\SystemSettings::getBooleanSetting(
                    'ephemeral_grader_enabled',
                    true
                ),
            ],
        ];
    }

    /**
     * Updates system settings. Temporarily available to the support team.
     *
     * @omegaup-request-param null|bool $ephemeral_grader_enabled
     *
     * @return array{status: string}
     */
    public static function apiUpdateSystemSettings(\OmegaUp\Request $r): array {
        // TODO: Restrict this endpoint to system admins again once the
        // permissions of the Operations Dashboard are redefined.
        $r->ensureUserHasAdministrativeAccess();

        $ephemeralGraderEnabled = $r->ensureOptionalBool(
            'ephemeral_grader_enabled'
        );
        if (!is_null($ephemeralGraderEnabled)) {
            \OmegaUp\DAO\SystemSettings::setBooleanSetting(
                'ephemeral_grader_enabled',
                $ephemeralGraderEnabled
            );
        }

        return [
            'status' => 'ok',
        ];
    }

    /**
     * @return array{entrypoint: string, templateProperties: array{payload: array<empty, empty>, title: \OmegaUp\TranslationString}}
     */
    public static function getGlobalSettingsForTypeScript(
        \OmegaUp\Request $r
    ): array {
        $r->ensureMainUserIdentity();
        if (!\OmegaUp\Authorization::isSystemAdmin($r->identity)) {
            throw new \OmegaUp\Exceptions\ForbiddenAccessException();
        }

        return [
            'entrypoint' => 'admin_global_settings',
            'templateProperties' => [
                'title' => new \OmegaUp\TranslationString(
                    'omegaupTitleAdminGlobalSettings'
                ),
                'payload' => [],
            ],
        ];
    }

    /**
     * @return array{entrypoint: string, templateProperties: array{payload: OperationsDashboardPayload, title: \OmegaUp\TranslationString, fullWidth: bool}}
     */
    public static function getOperationsDashboardForTypeScript(
        \OmegaUp\Request $r
    ): array {
        $r->ensureUserHasAdministrativeAccess();

        return [
            'entrypoint' => 'admin_operations_dashboard',
            'templateProperties' => [
                'title' => new \OmegaUp\TranslationString(
                    'omegaupTitleAdminOperations'
                ),
                'payload' => [
                        'accessLevel' => \OmegaUp\Authorization::getOperationsAccessLevel(
                            $r->identity
                        )->value,
                    'maintenanceMode' => self::getMaintenanceModeStatus(),
                    'maintenancePredefinedTemplates' => self::getMaintenancePredefinedTemplates(),
                ],
                'fullWidth' => true,
            ],
        ];
    }

    /**
     * @return array{entrypoint: string, templateProperties: array{payload: RolesCatalogPayload, title: \OmegaUp\TranslationString, fullWidth: bool}}
     */
    public static function getRolesCatalogForTypeScript(
        \OmegaUp\Request $r
    ): array {
        $r->ensureMainUserIdentity();
        self::ensureCanConsultRoles($r->identity);

        return [
            'entrypoint' => 'admin_role_catalog',
            'templateProperties' => [
                'title' => new \OmegaUp\TranslationString(
                    'omegaupTitleAdminRoles'
                ),
                'payload' => [
                    'accessLevel' => \OmegaUp\Authorization::getOperationsAccessLevel(
                        $r->identity
                    )->value,
                    'roles' => \OmegaUp\DAO\Roles::getAllWithCounts(),
                ],
                'fullWidth' => true,
            ],
        ];
    }

    /**
     * @return list<CronJob>
     */
    private static function cronJobsPayload(): array {
        $jobs = [];
        foreach (\OmegaUp\DAO\CronJobs::getAllOrdered() as $job) {
            $jobs[] = [
                'name' => strval($job->name),
                'description' => $job->description,
                'schedule' => $job->schedule,
                'enabled' => boolval($job->enabled),
            ];
        }
        return $jobs;
    }

    /**
     * @param list<\OmegaUp\DAO\VO\CronRuns> $runs
     *
     * @return list<CronRun>
     */
    private static function cronRunsPayload(array $runs): array {
        $result = [];
        foreach ($runs as $run) {
            /** @var list<CronRunPhase> */
            $phases = is_null($run->phases) ? [] : json_decode(
                $run->phases,
                associative: true
            );
            $result[] = [
                'run_id' => intval($run->run_id),
                'name' => strval($run->name),
                'hostname' => $run->hostname,
                'status' => strval($run->status),
                'started_at' => $run->started_at,
                'finished_at' => $run->finished_at,
                'duration_seconds' => $run->duration_seconds,
                'rows_affected' => $run->rows_affected,
                'phases' => $phases,
                'error_text' => $run->error_text,
            ];
        }
        return $result;
    }

    /**
     * @param list<\OmegaUp\DAO\VO\RecommendationModelRuns> $modelRuns
     *
     * @return list<RecommendationModelRun>
     */
    private static function recommendationModelRunsPayload(
        array $modelRuns
    ): array {
        $result = [];
        foreach ($modelRuns as $modelRun) {
            $result[] = [
                'model_run_id' => intval($modelRun->model_run_id),
                'map_score' => floatval($modelRun->map_score),
                'dataset_size' => intval($modelRun->dataset_size),
                'rng_seed' => $modelRun->rng_seed,
                'output_path' => $modelRun->output_path,
                'published' => boolval($modelRun->published),
                'skip_reason' => $modelRun->skip_reason,
                'created_at' => $modelRun->created_at,
            ];
        }
        return $result;
    }

    /**
     * @return array{jobs: list<CronJob>, runs: list<CronRun>, problemHealthFindings: list<ProblemHealthFinding>, recommendationModelRuns: list<RecommendationModelRun>}
     */
    private static function cronsPayload(): array {
        return [
            'jobs' => self::cronJobsPayload(),
            'runs' => self::cronRunsPayload(
                \OmegaUp\DAO\CronRuns::getRecent(self::CRON_RUNS_LIMIT)
            ),
            'problemHealthFindings' => \OmegaUp\DAO\ProblemHealthChecks::getOpenFindings(
                self::PROBLEM_HEALTH_FINDINGS_LIMIT
            ),
            'recommendationModelRuns' => self::recommendationModelRunsPayload(
                \OmegaUp\DAO\RecommendationModelRuns::getRecent(
                    self::RECOMMENDATION_MODEL_RUNS_LIMIT
                )
            ),
        ];
    }

    /**
     * Lists the registered cron jobs, their most recent runs, the open problem
     * health findings and the quality of the recommendation models.
     *
     * @return array{jobs: list<CronJob>, runs: list<CronRun>, problemHealthFindings: list<ProblemHealthFinding>, recommendationModelRuns: list<RecommendationModelRun>}
     */
    public static function apiGetCrons(\OmegaUp\Request $r): array {
        $r->ensureMainUserIdentity();
        if (!\OmegaUp\Authorization::isSystemAdmin($r->identity)) {
            throw new \OmegaUp\Exceptions\ForbiddenAccessException();
        }
        return self::cronsPayload();
    }

    /**
     * Returns the detail of a single cron run.
     *
     * @return array{run: CronRun|null}
     *
     * @omegaup-request-param int $run_id
     */
    public static function apiGetCronRun(\OmegaUp\Request $r): array {
        $r->ensureMainUserIdentity();
        if (!\OmegaUp\Authorization::isSystemAdmin($r->identity)) {
            throw new \OmegaUp\Exceptions\ForbiddenAccessException();
        }
        $run = \OmegaUp\DAO\CronRuns::getByPK($r->ensureInt('run_id'));
        if (is_null($run)) {
            return ['run' => null];
        }
        return ['run' => self::cronRunsPayload([$run])[0]];
    }

    /**
     * Resolves the registered cron job a request names.
     *
     * @omegaup-request-param string $name
     */
    private static function cronJobFromRequest(
        \OmegaUp\Request $r
    ): \OmegaUp\DAO\VO\CronJobs {
        $jobName = \OmegaUp\CronJobName::tryFrom($r->ensureString('name'));
        $job = is_null($jobName) ? null : \OmegaUp\DAO\CronJobs::getByName(
            $jobName->value
        );
        if (is_null($job)) {
            throw new \OmegaUp\Exceptions\InvalidParameterException(
                'parameterInvalid',
                'name'
            );
        }
        return $job;
    }

    /**
     * Queues a manual rerun of a registered cron job for a worker to pick up.
     * `queued` is false when the job already had a rerun waiting or running.
     *
     * @return array{queued: bool}
     *
     * @omegaup-request-param string $name
     */
    public static function apiRerunCron(\OmegaUp\Request $r): array {
        $r->ensureMainUserIdentity();
        if (!\OmegaUp\Authorization::isSystemAdmin($r->identity)) {
            throw new \OmegaUp\Exceptions\ForbiddenAccessException();
        }
        $name = strval(self::cronJobFromRequest($r)->name);

        \OmegaUp\DAO\DAO::transBegin();
        try {
            // Locking the job row makes concurrent requests for the same job
            // wait here, so only the first one can queue a rerun.
            $job = \OmegaUp\DAO\CronJobs::getByNameForUpdate($name);
            if (is_null($job)) {
                throw new \OmegaUp\Exceptions\InvalidParameterException(
                    'parameterInvalid',
                    'name'
                );
            }
            // The runner skips a disabled job, so the rerun could never succeed.
            if (!$job->enabled) {
                throw new \OmegaUp\Exceptions\PreconditionFailedException(
                    'cronControlPlaneJobDisabled'
                );
            }
            $queued = is_null(
                \OmegaUp\DAO\CronRunRequests::getActiveByName($name)
            );
            if ($queued) {
                \OmegaUp\DAO\CronRunRequests::create(
                    new \OmegaUp\DAO\VO\CronRunRequests([
                        'name' => $name,
                        'requested_by' => $r->user->user_id,
                        'status' => \OmegaUp\CronRunRequestStatus::Pending->value,
                    ])
                );
            }
            \OmegaUp\DAO\DAO::transEnd();
        } catch (\Exception $e) {
            \OmegaUp\DAO\DAO::transRollback();
            throw $e;
        }
        return ['queued' => $queued];
    }

    /**
     * Enables or disables a cron job. A disabled job skips its scheduled runs
     * and new rerun requests for it are refused.
     *
     * @return array{status: string}
     *
     * @omegaup-request-param bool $enabled
     * @omegaup-request-param string $name
     */
    public static function apiSetCronJobEnabled(\OmegaUp\Request $r): array {
        $r->ensureMainUserIdentity();
        if (!\OmegaUp\Authorization::isSystemAdmin($r->identity)) {
            throw new \OmegaUp\Exceptions\ForbiddenAccessException();
        }
        $job = self::cronJobFromRequest($r);
        \OmegaUp\DAO\CronJobs::setEnabled(
            strval($job->name),
            $r->ensureBool('enabled')
        );
        return ['status' => 'ok'];
    }

    /**
     * @return array{entrypoint: string, templateProperties: array{payload: CronsDetailsPayload, title: \OmegaUp\TranslationString}}
     */
    public static function getCronsForTypeScript(\OmegaUp\Request $r): array {
        $r->ensureMainUserIdentity();
        if (!\OmegaUp\Authorization::isSystemAdmin($r->identity)) {
            throw new \OmegaUp\Exceptions\ForbiddenAccessException();
        }

        return [
            'entrypoint' => 'admin_crons',
            'templateProperties' => [
                'title' => new \OmegaUp\TranslationString(
                    'omegaupTitleAdminCrons'
                ),
                'payload' => self::cronsPayload(),
            ],
        ];
    }

    private static function ensureCanConsultRoles(
        \OmegaUp\DAO\VO\Identities $identity
    ): void {
        if (
            \OmegaUp\Authorization::isSystemAdmin($identity) ||
            \OmegaUp\Authorization::isSupportTeamMember($identity)
        ) {
            return;
        }
        throw new \OmegaUp\Exceptions\ForbiddenAccessException();
    }

    /**
     * @return array{roles: list<RoleSummary>}
     */
    public static function apiGetRoles(\OmegaUp\Request $r): array {
        $r->ensureMainUserIdentity();
        self::ensureCanConsultRoles($r->identity);

        return ['roles' => \OmegaUp\DAO\Roles::getAllWithCounts()];
    }

    /**
     * @return RoleDetails
     *
     * @omegaup-request-param string $role
     */
    public static function apiGetRoleDetails(\OmegaUp\Request $r): array {
        $r->ensureMainUserIdentity();
        self::ensureCanConsultRoles($r->identity);

        $details = \OmegaUp\DAO\Roles::getDetailsByName(
            $r->ensureString('role')
        );
        if (is_null($details)) {
            throw new \OmegaUp\Exceptions\InvalidParameterException(
                'parameterNotFound',
                'role'
            );
        }

        return $details;
    }

    /**
     * @return RoleAssignmentsResponse
     *
     * @omegaup-request-param string $assignment_type
     * @omegaup-request-param int $page
     * @omegaup-request-param int $page_size
     * @omegaup-request-param null|string $query
     * @omegaup-request-param string $role
     */
    public static function apiGetRoleAssignments(\OmegaUp\Request $r): array {
        $r->ensureMainUserIdentity();
        self::ensureCanConsultRoles($r->identity);

        $roleVO = \OmegaUp\DAO\Roles::getByName($r->ensureString('role'));
        $roleId = intval($roleVO->role_id);
        $type = $r->ensureString('assignment_type');
        if (!in_array($type, ['user', 'group'], true)) {
            throw new \OmegaUp\Exceptions\InvalidParameterException(
                'parameterInvalid',
                'assignment_type'
            );
        }
        $query = substr($r->ensureOptionalString('query') ?? '', 0, 256);
        $page = max(1, $r->ensureOptionalInt('page') ?? 1);
        $pageSize = min(
            self::ROLE_ASSIGNMENTS_MAX_PAGE_SIZE,
            max(
                1,
                $r->ensureOptionalInt(
                    'page_size'
                ) ?? self::ROLE_ASSIGNMENTS_PAGE_SIZE
            )
        );

        $dao = $type === 'user'
            ? \OmegaUp\DAO\UserRoles::class
            : \OmegaUp\DAO\GroupRoles::class;

        return $dao::getAssignmentsByRole(
            $roleId,
            $query,
            $page,
            $pageSize
        );
    }

    /**
     * Searches schools by ID or name for administrative review.
     *
     * @return array{schools: list<array{school_id: int, name: string, country_id: null|string, state_id: null|string, country_name: null|string, state_name: null|string}>}
     *
     * @omegaup-request-param int|null $limit
     * @omegaup-request-param int|null $offset
     * @omegaup-request-param string $query
     */
    public static function apiSearchSchoolsForReview(
        \OmegaUp\Request $r
    ): array {
        $r->ensureMainUserIdentity();
        if (
            !\OmegaUp\Authorization::isSystemAdmin($r->identity) &&
            !\OmegaUp\Authorization::isSupportTeamMember($r->identity)
        ) {
            throw new \OmegaUp\Exceptions\ForbiddenAccessException();
        }

        $query = $r->ensureString('query');
        $offset = $r->ensureOptionalInt('offset', 0) ?? 0;
        $limit = $r->ensureOptionalInt('limit', 1, 100) ?? 20;

        return [
            'schools' => \OmegaUp\DAO\Schools::searchForAdminReview(
                $query,
                $offset,
                $limit
            ),
        ];
    }
}
