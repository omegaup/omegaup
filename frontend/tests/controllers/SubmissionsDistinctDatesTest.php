<?php
/**
 * Tests for \OmegaUp\DAO\Submissions::getDistinctSubmissionDatesInRange().
 */
class SubmissionsDistinctDatesTest extends \OmegaUp\Test\ControllerTestCase {
    private static function createSubmissionAt(
        array $problemData,
        \OmegaUp\DAO\VO\Identities $identity,
        \OmegaUp\Test\ScopedLoginToken $login,
        int $timestamp,
        string $verdict = 'AC',
        string $type = 'normal',
        string $status = 'ready'
    ): void {
        \OmegaUp\Time::setTimeForTesting($timestamp);
        $runData = \OmegaUp\Test\Factories\Run::createRunToProblem(
            $problemData,
            $identity,
            $login
        );
        if ($status === 'ready') {
            \OmegaUp\Test\Factories\Run::gradeRun(
                $runData,
                $verdict === 'AC' ? 1.0 : 0.0,
                $verdict
            );
        }
        if ($type !== 'normal' || $status !== 'ready') {
            $submission = \OmegaUp\DAO\Submissions::getByGuid(
                $runData['response']['guid']
            );
            self::assertNotNull($submission);
            $submission->type = $type;
            $submission->status = $status;
            $submission->verdict = $verdict;
            \OmegaUp\DAO\Submissions::update($submission);
        }
    }

    public function testEmptyAndSameDayDeduplicationOrder(): void {
        ['identity' => $identity] = \OmegaUp\Test\Factories\User::createUser();
        $id = intval($identity->identity_id);
        $start = gmmktime(0, 0, 0, 12, 15, 2026);
        $end = gmmktime(0, 0, 0, 12, 19, 2026);
        $this->assertSame(
            [],
            \OmegaUp\DAO\Submissions::getDistinctSubmissionDatesInRange(
                $id,
                $start,
                $end
            )
        );

        $problemData = \OmegaUp\Test\Factories\Problem::createProblem();
        $login = self::login($identity);
        $day1 = gmmktime(10, 0, 0, 12, 16, 2026);
        self::createSubmissionAt($problemData, $identity, $login, $day1);
        self::createSubmissionAt($problemData, $identity, $login, $day1 + 120);
        self::createSubmissionAt(
            $problemData,
            $identity,
            $login,
            gmmktime(14, 0, 0, 12, 18, 2026)
        );

        $this->assertSame(
            ['2026-12-18', '2026-12-16'],
            \OmegaUp\DAO\Submissions::getDistinctSubmissionDatesInRange(
                $id,
                $start,
                $end
            )
        );
    }

    public function testRespectsUtcHalfOpenRangeAndMidnightBoundary(): void {
        $problemData = \OmegaUp\Test\Factories\Problem::createProblem();
        $dec17Start = gmmktime(0, 0, 0, 12, 17, 2026);
        $dec18Start = gmmktime(0, 0, 0, 12, 18, 2026);

        ['identity' => $userA] = \OmegaUp\Test\Factories\User::createUser();
        $loginA = self::login($userA);
        self::createSubmissionAt(
            $problemData,
            $userA,
            $loginA,
            gmmktime(
                23,
                59,
                59,
                12,
                16,
                2026
            )
        );
        self::createSubmissionAt($problemData, $userA, $loginA, $dec18Start);
        $this->assertSame(
            [],
            \OmegaUp\DAO\Submissions::getDistinctSubmissionDatesInRange(
                intval($userA->identity_id),
                $dec17Start,
                $dec18Start
            )
        );

        ['identity' => $userB] = \OmegaUp\Test\Factories\User::createUser();
        $loginB = self::login($userB);
        self::createSubmissionAt($problemData, $userB, $loginB, $dec17Start);
        self::createSubmissionAt(
            $problemData,
            $userB,
            $loginB,
            gmmktime(
                23,
                59,
                59,
                12,
                17,
                2026
            )
        );
        $this->assertSame(
            ['2026-12-17'],
            \OmegaUp\DAO\Submissions::getDistinctSubmissionDatesInRange(
                intval($userB->identity_id),
                $dec17Start,
                $dec18Start
            )
        );
    }

    public function testFiltersVerdictTypeAndStatus(): void {
        ['identity' => $identity] = \OmegaUp\Test\Factories\User::createUser();
        $problemData = \OmegaUp\Test\Factories\Problem::createProblem();
        $login = self::login($identity);

        $base = gmmktime(12, 0, 0, 12, 15, 2026);
        self::createSubmissionAt(
            $problemData,
            $identity,
            $login,
            $base,
            'WA',
            'normal',
            'ready'
        );
        self::createSubmissionAt(
            $problemData,
            $identity,
            $login,
            $base + 86400,
            'AC',
            'test',
            'ready'
        );
        self::createSubmissionAt(
            $problemData,
            $identity,
            $login,
            $base + 2 * 86400,
            'AC',
            'disqualified',
            'ready'
        );
        self::createSubmissionAt(
            $problemData,
            $identity,
            $login,
            $base + 3 * 86400,
            'AC',
            'normal',
            'running'
        );

        $id = intval($identity->identity_id);
        $start = gmmktime(0, 0, 0, 12, 15, 2026);
        $end = gmmktime(0, 0, 0, 12, 20, 2026);
        $this->assertSame(
            [],
            \OmegaUp\DAO\Submissions::getDistinctSubmissionDatesInRange(
                $id,
                $start,
                $end,
                true
            )
        );
        $this->assertSame(
            ['2026-12-15'],
            \OmegaUp\DAO\Submissions::getDistinctSubmissionDatesInRange(
                $id,
                $start,
                $end,
                false
            )
        );
    }
}
