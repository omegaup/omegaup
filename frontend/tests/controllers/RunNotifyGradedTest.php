<?php

/**
 * Unittest for Run::apiNotifyGraded()
 */
class RunNotifyGradedTest extends \OmegaUp\Test\ControllerTestCase {
    /**
     * Test calling apiNotifyGraded with invalid or missing token
     */
    public function testNotifyGradedUnauthorized(): void {
        ['identity' => $identity] = \OmegaUp\Test\Factories\User::createUser();
        $problemData = \OmegaUp\Test\Factories\Problem::createProblem();
        $runData = \OmegaUp\Test\Factories\Run::createRunToProblem(
            $problemData,
            $identity
        );

        // Missing token
        try {
            \OmegaUp\Controllers\Run::apiNotifyGraded(new \OmegaUp\Request([
                'run_alias' => $runData['response']['guid'],
            ]));
            $this->fail('Expected ForbiddenAccessException');
        } catch (\OmegaUp\Exceptions\ForbiddenAccessException $e) {
            // Expected
        }

        // Invalid token
        try {
            \OmegaUp\Controllers\Run::apiNotifyGraded(new \OmegaUp\Request([
                'token' => 'invalid_secret_token',
                'run_alias' => $runData['response']['guid'],
            ]));
            $this->fail('Expected ForbiddenAccessException');
        } catch (\OmegaUp\Exceptions\ForbiddenAccessException $e) {
            // Expected
        }
    }

    /**
     * Test calling apiNotifyGraded with invalid or missing run alias
     */
    public function testNotifyGradedInvalidRunAlias(): void {
        // Missing run_alias parameter
        try {
            \OmegaUp\Controllers\Run::apiNotifyGraded(new \OmegaUp\Request([
                'token' => OMEGAUP_GRADER_SECRET,
            ]));
            $this->fail('Expected InvalidParameterException');
        } catch (\OmegaUp\Exceptions\InvalidParameterException $e) {
            // Expected
        }

        // Empty run_alias
        try {
            \OmegaUp\Controllers\Run::apiNotifyGraded(new \OmegaUp\Request([
                'token' => OMEGAUP_GRADER_SECRET,
                'run_alias' => '',
            ]));
            $this->fail('Expected InvalidParameterException');
        } catch (\OmegaUp\Exceptions\InvalidParameterException $e) {
            // Expected
        }

        // Invalid run_alias format
        try {
            \OmegaUp\Controllers\Run::apiNotifyGraded(new \OmegaUp\Request([
                'token' => OMEGAUP_GRADER_SECRET,
                'run_alias' => 'invalid alias with spaces!',
            ]));
            $this->fail('Expected InvalidParameterException');
        } catch (\OmegaUp\Exceptions\InvalidParameterException $e) {
            // Expected
        }

        // Non-existent run_alias
        try {
            \OmegaUp\Controllers\Run::apiNotifyGraded(new \OmegaUp\Request([
                'token' => OMEGAUP_GRADER_SECRET,
                'run_alias' => 'nonexistent_guid_12345',
            ]));
            $this->fail('Expected NotFoundException');
        } catch (\OmegaUp\Exceptions\NotFoundException $e) {
            $this->assertSame('runNotFound', $e->getMessage());
        }
    }

    /**
     * Test calling apiNotifyGraded when submission has no current run
     */
    public function testNotifyGradedSubmissionWithoutCurrentRun(): void {
        ['identity' => $identity] = \OmegaUp\Test\Factories\User::createUser();
        $problemData = \OmegaUp\Test\Factories\Problem::createProblem();
        $runData = \OmegaUp\Test\Factories\Run::createRunToProblem(
            $problemData,
            $identity
        );

        $submission = \OmegaUp\DAO\Submissions::getByGuid(
            $runData['response']['guid']
        );
        $this->assertNotNull($submission);
        $submission->current_run_id = null;
        \OmegaUp\DAO\Submissions::update($submission);

        try {
            \OmegaUp\Controllers\Run::apiNotifyGraded(new \OmegaUp\Request([
                'token' => OMEGAUP_GRADER_SECRET,
                'run_alias' => $runData['response']['guid'],
            ]));
            $this->fail('Expected NotFoundException');
        } catch (\OmegaUp\Exceptions\NotFoundException $e) {
            $this->assertSame('runNotFound', $e->getMessage());
        }
    }

    /**
     * Test that an AC normal run invalidates the rank cache
     */
    public function testNotifyGradedACNormalRunInvalidatesCache(): void {
        ['identity' => $identity] = \OmegaUp\Test\Factories\User::createUser();
        $problemData = \OmegaUp\Test\Factories\Problem::createProblem();
        $runData = \OmegaUp\Test\Factories\Run::createRunToProblem(
            $problemData,
            $identity
        );

        // Grade run as AC
        \OmegaUp\Test\Factories\Run::gradeRun(
            $runData,
            points: 1,
            verdict: 'AC'
        );

        // Warm the rank cache
        \OmegaUp\Controllers\User::getRankByProblemsSolved(null, '', 1, 100);
        $rankCacheKey = '1-100--';

        $cachedRank = \OmegaUp\Cache::getFromCacheOrSet(
            \OmegaUp\Cache::PROBLEMS_SOLVED_RANK,
            $rankCacheKey,
            fn () => null
        );
        $this->assertNotNull($cachedRank, 'Cache should be warmed.');

        // Trigger apiNotifyGraded
        $response = \OmegaUp\Controllers\Run::apiNotifyGraded(new \OmegaUp\Request([
            'token' => OMEGAUP_GRADER_SECRET,
            'run_alias' => $runData['response']['guid'],
        ]));
        $this->assertSame('ok', $response['status']);

        // Rank cache should now be cleared
        $cachedRankAfter = \OmegaUp\Cache::getFromCacheOrSet(
            \OmegaUp\Cache::PROBLEMS_SOLVED_RANK,
            $rankCacheKey,
            fn () => null
        );
        $this->assertNull(
            $cachedRankAfter,
            'Rank cache must be invalidated on AC normal run.'
        );
    }

    /**
     * Test that non-AC runs (WA, TLE, etc.) do NOT invalidate the rank cache
     */
    public function testNotifyGradedNonACDoesNotInvalidateCache(): void {
        ['identity' => $identity] = \OmegaUp\Test\Factories\User::createUser();
        $problemData = \OmegaUp\Test\Factories\Problem::createProblem();
        $runData = \OmegaUp\Test\Factories\Run::createRunToProblem(
            $problemData,
            $identity
        );

        // Grade run as WA
        \OmegaUp\Test\Factories\Run::gradeRun(
            $runData,
            points: 0,
            verdict: 'WA'
        );

        // Warm the rank cache
        \OmegaUp\Controllers\User::getRankByProblemsSolved(null, '', 1, 100);
        $rankCacheKey = '1-100--';

        // Trigger apiNotifyGraded
        $response = \OmegaUp\Controllers\Run::apiNotifyGraded(new \OmegaUp\Request([
            'token' => OMEGAUP_GRADER_SECRET,
            'run_alias' => $runData['response']['guid'],
        ]));
        $this->assertSame('ok', $response['status']);

        // Cache must still remain populated!
        $cachedRankAfter = \OmegaUp\Cache::getFromCacheOrSet(
            \OmegaUp\Cache::PROBLEMS_SOLVED_RANK,
            $rankCacheKey,
            fn () => null
        );
        $this->assertNotNull(
            $cachedRankAfter,
            'Cache must NOT be invalidated for non-AC runs.'
        );
    }

    /**
     * Test that admin test runs do NOT invalidate the rank cache
     */
    public function testNotifyGradedTestRunDoesNotInvalidateCache(): void {
        $contestData = \OmegaUp\Test\Factories\Contest::createContest();
        $problemData = \OmegaUp\Test\Factories\Problem::createProblem();
        \OmegaUp\Test\Factories\Contest::addProblemToContest(
            $problemData,
            $contestData
        );

        // Admin submits test run in contest (type == 'test')
        $runData = \OmegaUp\Test\Factories\Run::createRun(
            $problemData,
            $contestData,
            $contestData['director']
        );
        \OmegaUp\Test\Factories\Run::gradeRun(
            $runData,
            points: 1,
            verdict: 'AC'
        );

        // Warm the rank cache
        \OmegaUp\Controllers\User::getRankByProblemsSolved(null, '', 1, 100);
        $rankCacheKey = '1-100--';

        // Trigger apiNotifyGraded
        $response = \OmegaUp\Controllers\Run::apiNotifyGraded(new \OmegaUp\Request([
            'token' => OMEGAUP_GRADER_SECRET,
            'run_alias' => $runData['response']['guid'],
        ]));
        $this->assertSame('ok', $response['status']);

        // Cache must NOT be cleared because type == 'test'
        $cachedRankAfter = \OmegaUp\Cache::getFromCacheOrSet(
            \OmegaUp\Cache::PROBLEMS_SOLVED_RANK,
            $rankCacheKey,
            fn () => null
        );
        $this->assertNotNull(
            $cachedRankAfter,
            'Cache must NOT be invalidated for test runs.'
        );
    }
}
