<?php

/**
 * Tests for the batched DAO lookups.
 */
class BatchLookupsTest extends \OmegaUp\Test\ControllerTestCase {
    public function testBatchedLookupsMatchSingleLookups() {
        $problemData = \OmegaUp\Test\Factories\Problem::createProblem();
        $contestData = \OmegaUp\Test\Factories\Contest::createContest();
        \OmegaUp\Test\Factories\Contest::addProblemToContest(
            $problemData,
            $contestData
        );
        ['identity' => $identity] = \OmegaUp\Test\Factories\User::createUser();
        $runData = \OmegaUp\Test\Factories\Run::createRun(
            $problemData,
            $contestData,
            $identity
        );
        $guid = $runData['response']['guid'];
        $problemId = intval($problemData['problem']->problem_id);
        $problemsetId = intval($contestData['contest']->problemset_id);

        $submissions = \OmegaUp\DAO\Submissions::getByGuids([$guid]);
        $this->assertSame([$guid], array_keys($submissions));
        $runId = intval($submissions[$guid]->current_run_id);

        $this->assertSame(
            [$problemId],
            array_keys(\OmegaUp\DAO\Problems::getByPKs([$problemId]))
        );
        $this->assertSame(
            [$problemsetId],
            array_keys(\OmegaUp\DAO\Problemsets::getByPKs([$problemsetId]))
        );
        $this->assertSame(
            [$runId],
            array_keys(\OmegaUp\DAO\Runs::getByPKs([$runId]))
        );
    }

    public function testBatchedLookupsWithoutKeys() {
        $this->assertSame([], \OmegaUp\DAO\Submissions::getByGuids([]));
        $this->assertSame([], \OmegaUp\DAO\Problems::getByPKs([]));
        $this->assertSame([], \OmegaUp\DAO\Problemsets::getByPKs([]));
        $this->assertSame([], \OmegaUp\DAO\Runs::getByPKs([]));
        $this->assertSame(
            [],
            \OmegaUp\DAO\SubmissionFeedback::getFeedbackForSubmissions([])
        );
    }
}
