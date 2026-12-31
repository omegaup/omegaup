<?php

/**
 * Queries used while a contest is running: run lists, scoreboard and problems.
 */
class ContestRunsQueriesTest extends \OmegaUp\Test\ControllerTestCase {
    /**
     * @return array{contest: array, problems: list<array>, guids: list<string>}
     */
    private static function createContestWithRuns(): array {
        $contest = \OmegaUp\Test\Factories\Contest::createContest();
        $problems = [];
        for ($i = 0; $i < 2; $i++) {
            $problems[] = \OmegaUp\Test\Factories\Problem::createProblem();
            \OmegaUp\Test\Factories\Contest::addProblemToContest(
                $problems[$i],
                $contest
            );
        }
        $guids = [];
        for ($i = 0; $i < 5; $i++) {
            ['identity' => $identity] = \OmegaUp\Test\Factories\User::createUser();
            \OmegaUp\Test\Factories\Contest::addUser($contest, $identity);
            $run = \OmegaUp\Test\Factories\Run::createRun(
                $problems[0],
                $contest,
                $identity
            );
            \OmegaUp\Test\Factories\Run::gradeRun($run);
            $guids[] = $run['response']['guid'];
        }
        return [
            'contest' => $contest,
            'problems' => $problems,
            'guids' => $guids,
        ];
    }

    private static function addFeedback(string $guid): void {
        $submission = \OmegaUp\DAO\Submissions::getByGuid($guid);
        \OmegaUp\DAO\SubmissionFeedback::create(
            new \OmegaUp\DAO\VO\SubmissionFeedback([
                'identity_id' => $submission->identity_id,
                'submission_id' => $submission->submission_id,
                'feedback' => 'feedback',
            ])
        );
    }

    public function testRunsListPagesAndSuggestions() {
        ['contest' => $contest, 'guids' => $guids] = self::createContestWithRuns();
        self::addFeedback($guids[1]);
        self::addFeedback($guids[1]);
        $problemsetId = intval($contest['contest']->problemset_id);

        $pages = [];
        $suggestions = [];
        foreach ([0, 1, 2, 3] as $page) {
            $result = \OmegaUp\DAO\Runs::getAllRuns(
                $problemsetId,
                status: null,
                verdict: null,
                problemId: null,
                language: null,
                identityId: null,
                offset: $page,
                rowCount: 2
            );
            $this->assertSame(5, $result['totalRuns']);
            $pages[] = array_column($result['runs'], 'guid');
            $suggestions += array_column(
                $result['runs'],
                'suggestions',
                'guid'
            );
        }
        $newestFirst = array_reverse($guids);
        $this->assertSame(
            [...array_chunk($newestFirst, 2), []],
            $pages
        );
        $this->assertSame(2, $suggestions[$guids[1]]);
        $this->assertSame(0, $suggestions[$guids[0]]);

        $submission = \OmegaUp\DAO\Submissions::getByGuid($guids[1]);
        $runs = \OmegaUp\DAO\Runs::getForProblemDetails(
            intval($submission->problem_id),
            $problemsetId,
            intval($submission->identity_id)
        );
        $this->assertCount(1, $runs);
        $this->assertSame(2, $runs[0]['suggestions']);
    }

    public function testScoreByGroupIsOnlyReadWhenNeeded() {
        ['contest' => $contest] = self::createContestWithRuns();
        $problemsetId = intval($contest['contest']->problemset_id);

        $runs = \OmegaUp\DAO\Runs::getProblemsetRuns(
            $problemsetId,
            withScoreByGroup: false
        );
        $this->assertCount(5, $runs);
        $this->assertNull($runs[0]['score_by_group']);

        $runs = \OmegaUp\DAO\Runs::getProblemsetRuns($problemsetId);
        $this->assertNotNull($runs[0]['score_by_group']);
    }

    public function testProblemsKnowWhetherTheyHaveSubmissions() {
        ['contest' => $contest, 'problems' => $problems] = self::createContestWithRuns();

        $hasSubmissions = array_column(
            \OmegaUp\DAO\ProblemsetProblems::getProblemsByProblemset(
                intval($contest['contest']->problemset_id),
                needSubmissions: true
            ),
            'has_submissions',
            'alias'
        );
        $this->assertTrue(
            $hasSubmissions[$problems[0]['request']['problem_alias']]
        );
        $this->assertFalse(
            $hasSubmissions[$problems[1]['request']['problem_alias']]
        );
    }
}
