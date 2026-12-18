<?php
/**
 * Tests for computing the user's current submission streak and exposing it
 * in CommonPayload.
 */
class UserCurrentStreakTest extends \OmegaUp\Test\ControllerTestCase {
    /** @var int */
    private static $baseUtcNoon = 1797595200; // 2026-12-18 12:00:00 UTC

    public function setUp(): void {
        parent::setUp();
        \OmegaUp\UITools::clearCurrentStreakCacheForTesting();
    }

    /**
     * Helper to create and optionally grade a submission at a given UTC
     * timestamp. When creating multiple runs for the same identity, callers
     * must pass timestamps in chronological order at least 60 seconds apart.
     */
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

    /**
     * Null identity and logged-out CommonPayload should both yield 0.
     */
    public function testNullIdentityAndLoggedOutCommonPayload(): void {
        \OmegaUp\Time::setTimeForTesting(self::$baseUtcNoon);
        $this->assertSame(0, \OmegaUp\Controllers\User::getCurrentStreak(null));

        self::logout();
        $payload = \OmegaUp\UITools::getCommonPayload();
        $this->assertFalse($payload['isLoggedIn']);
        $this->assertSame(0, $payload['currentStreak']);
    }

    /**
     * A user with no submissions has a current streak of 0.
     */
    public function testNoSubmissionsReturnsZero(): void {
        ['identity' => $identity] = \OmegaUp\Test\Factories\User::createUser();
        \OmegaUp\Time::setTimeForTesting(self::$baseUtcNoon);

        $this->assertSame(
            0,
            \OmegaUp\Controllers\User::getCurrentStreak($identity)
        );
    }

    /**
     * A single accepted submission today produces a streak of 1.
     */
    public function testSubmissionTodayOnlyReturnsOne(): void {
        ['identity' => $identity] = \OmegaUp\Test\Factories\User::createUser();
        $problemData = \OmegaUp\Test\Factories\Problem::createProblem();
        $login = self::login($identity);

        self::createSubmissionAt(
            $problemData,
            $identity,
            $login,
            self::$baseUtcNoon
        );

        $this->assertSame(
            1,
            \OmegaUp\Controllers\User::getCurrentStreak($identity)
        );
    }

    /**
     * Consecutive daily accepted submissions ending today count all days.
     */
    public function testMultiDayStreakEndingToday(): void {
        ['identity' => $identity] = \OmegaUp\Test\Factories\User::createUser();
        $problemData = \OmegaUp\Test\Factories\Problem::createProblem();
        $login = self::login($identity);

        for ($daysAgo = 3; $daysAgo >= 0; $daysAgo--) {
            self::createSubmissionAt(
                $problemData,
                $identity,
                $login,
                self::$baseUtcNoon - ($daysAgo * 86400)
            );
        }

        $this->assertSame(
            4,
            \OmegaUp\Controllers\User::getCurrentStreak($identity)
        );
    }

    /**
     * If today has no submission yet, yesterday's streak still counts, and
     * UITools::getCommonPayload() exposes it when logged in.
     */
    public function testStreakPreservedWhenTodayHasNoSubmissionYet(): void {
        ['identity' => $identity] = \OmegaUp\Test\Factories\User::createUser();
        $problemData = \OmegaUp\Test\Factories\Problem::createProblem();
        $login = self::login($identity);

        for ($daysAgo = 3; $daysAgo >= 1; $daysAgo--) {
            self::createSubmissionAt(
                $problemData,
                $identity,
                $login,
                self::$baseUtcNoon - ($daysAgo * 86400)
            );
        }

        \OmegaUp\Time::setTimeForTesting(self::$baseUtcNoon);
        $this->assertSame(
            3,
            \OmegaUp\Controllers\User::getCurrentStreak($identity)
        );

        $_REQUEST[OMEGAUP_AUTH_TOKEN_COOKIE_NAME] = $login->auth_token;
        \OmegaUp\Controllers\Session::invalidateLocalCache();
        $payload = \OmegaUp\UITools::getCommonPayload();
        $this->assertTrue($payload['isLoggedIn']);
        $this->assertSame(3, $payload['currentStreak']);
    }

    /**
     * Missing a full UTC day resets the active streak to 0 (or restarts at 1
     * if there is a new submission today).
     */
    public function testFullMissedDayResetsStreak(): void {
        $problemData = \OmegaUp\Test\Factories\Problem::createProblem();

        ['identity' => $inactiveToday] = \OmegaUp\Test\Factories\User::createUser();
        $loginInactive = self::login($inactiveToday);
        self::createSubmissionAt(
            $problemData,
            $inactiveToday,
            $loginInactive,
            self::$baseUtcNoon - (3 * 86400)
        );
        self::createSubmissionAt(
            $problemData,
            $inactiveToday,
            $loginInactive,
            self::$baseUtcNoon - (2 * 86400)
        );
        \OmegaUp\Time::setTimeForTesting(self::$baseUtcNoon);
        $this->assertSame(
            0,
            \OmegaUp\Controllers\User::getCurrentStreak($inactiveToday)
        );

        ['identity' => $restartedToday] = \OmegaUp\Test\Factories\User::createUser();
        $loginRestarted = self::login($restartedToday);
        self::createSubmissionAt(
            $problemData,
            $restartedToday,
            $loginRestarted,
            self::$baseUtcNoon - (2 * 86400)
        );
        self::createSubmissionAt(
            $problemData,
            $restartedToday,
            $loginRestarted,
            self::$baseUtcNoon
        );
        $this->assertSame(
            1,
            \OmegaUp\Controllers\User::getCurrentStreak($restartedToday)
        );
    }

    /**
     * Multiple accepted submissions on the same UTC day count only once.
     */
    public function testMultipleSubmissionsSameDayCountOnce(): void {
        ['identity' => $identity] = \OmegaUp\Test\Factories\User::createUser();
        $problemData = \OmegaUp\Test\Factories\Problem::createProblem();
        $login = self::login($identity);

        $yesterday = self::$baseUtcNoon - 86400;
        self::createSubmissionAt($problemData, $identity, $login, $yesterday);
        self::createSubmissionAt(
            $problemData,
            $identity,
            $login,
            $yesterday + 120
        );

        self::createSubmissionAt(
            $problemData,
            $identity,
            $login,
            self::$baseUtcNoon
        );
        self::createSubmissionAt(
            $problemData,
            $identity,
            $login,
            self::$baseUtcNoon + 120
        );
        self::createSubmissionAt(
            $problemData,
            $identity,
            $login,
            self::$baseUtcNoon + 240
        );

        $this->assertSame(
            2,
            \OmegaUp\Controllers\User::getCurrentStreak($identity)
        );
    }

    /**
     * Non-AC verdicts, test runs, disqualified runs, and non-ready runs are
     * ignored when computing the streak.
     */
    public function testIgnoresNonAcTestDisqualifiedAndNonReadySubmissions(): void {
        ['identity' => $identity] = \OmegaUp\Test\Factories\User::createUser();
        $problemData = \OmegaUp\Test\Factories\Problem::createProblem();
        $login = self::login($identity);

        $yesterday = self::$baseUtcNoon - 86400;
        self::createSubmissionAt(
            $problemData,
            $identity,
            $login,
            $yesterday,
            'WA',
            'normal',
            'ready'
        );
        self::createSubmissionAt(
            $problemData,
            $identity,
            $login,
            $yesterday + 120,
            'AC',
            'test',
            'ready'
        );
        self::createSubmissionAt(
            $problemData,
            $identity,
            $login,
            self::$baseUtcNoon,
            'AC',
            'disqualified',
            'ready'
        );
        self::createSubmissionAt(
            $problemData,
            $identity,
            $login,
            self::$baseUtcNoon + 120,
            'AC',
            'normal',
            'running'
        );

        $this->assertSame(
            0,
            \OmegaUp\Controllers\User::getCurrentStreak($identity)
        );
    }

    /**
     * Day boundaries follow UTC midnight (00:00:00 to 23:59:59 UTC).
     */
    public function testUtcMidnightBoundary(): void {
        $problemData = \OmegaUp\Test\Factories\Problem::createProblem();
        $dec16End = gmmktime(23, 59, 59, 12, 16, 2026);
        $dec17End = gmmktime(23, 59, 59, 12, 17, 2026);
        $dec18Start = gmmktime(0, 0, 5, 12, 18, 2026);
        $dec18Check = gmmktime(12, 0, 0, 12, 18, 2026);

        ['identity' => $consecutiveUser] = \OmegaUp\Test\Factories\User::createUser();
        $loginConsecutive = self::login($consecutiveUser);
        self::createSubmissionAt(
            $problemData,
            $consecutiveUser,
            $loginConsecutive,
            $dec17End
        );
        self::createSubmissionAt(
            $problemData,
            $consecutiveUser,
            $loginConsecutive,
            $dec18Start
        );
        \OmegaUp\Time::setTimeForTesting($dec18Check);
        $this->assertSame(
            2,
            \OmegaUp\Controllers\User::getCurrentStreak($consecutiveUser)
        );

        ['identity' => $gapUser] = \OmegaUp\Test\Factories\User::createUser();
        $loginGap = self::login($gapUser);
        self::createSubmissionAt(
            $problemData,
            $gapUser,
            $loginGap,
            $dec16End
        );
        self::createSubmissionAt(
            $problemData,
            $gapUser,
            $loginGap,
            $dec18Start
        );
        \OmegaUp\Time::setTimeForTesting($dec18Check);
        $this->assertSame(
            1,
            \OmegaUp\Controllers\User::getCurrentStreak($gapUser)
        );
    }

    /**
     * Streaks longer than a single 90-day query chunk are counted completely.
     */
    public function testStreakLongerThanSingleChunk(): void {
        ['identity' => $identity] = \OmegaUp\Test\Factories\User::createUser();
        $problemData = \OmegaUp\Test\Factories\Problem::createProblem();
        $login = self::login($identity);

        $totalDays = 95;
        for ($daysAgo = $totalDays - 1; $daysAgo >= 0; $daysAgo--) {
            self::createSubmissionAt(
                $problemData,
                $identity,
                $login,
                self::$baseUtcNoon - ($daysAgo * 86400)
            );
        }

        $this->assertSame(
            $totalDays,
            \OmegaUp\Controllers\User::getCurrentStreak($identity)
        );
    }
}
