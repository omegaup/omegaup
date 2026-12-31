<?php

/**
 * The report of a contest should only get the details of the best run of each contestant.
 */
class ContestReportQueriesTest extends \OmegaUp\Test\ControllerTestCase {
    public function testReportQueries() {
        $contest = \OmegaUp\Test\Factories\Contest::createContest();
        $problem = \OmegaUp\Test\Factories\Problem::createProblem();
        \OmegaUp\Test\Factories\Contest::addProblemToContest(
            $problem,
            $contest
        );
        $_detourGrader = new \OmegaUp\Test\ScopedGraderDetour();
        $bestRuns = [];
        $counts = [];
        $ranking = [];
        $startTime = \OmegaUp\Time::get();
        foreach ([2, 6] as $newContestants) {
            for ($i = 0; $i < $newContestants; $i++) {
                [
                    'identity' => $identity,
                ] = \OmegaUp\Test\Factories\User::createUser();
                \OmegaUp\Test\Factories\Contest::addUser($contest, $identity);
                // Every run is better than the previous one.
                foreach ([0.1, 0.5, 1.0] as $n => $score) {
                    \OmegaUp\Time::setTimeForTesting($startTime + 90 * $n);
                    $run = \OmegaUp\Test\Factories\Run::createRun(
                        $problem,
                        $contest,
                        $identity
                    );
                    \OmegaUp\Test\Factories\Run::gradeRun(
                        $run,
                        $score,
                        $score == 1.0 ? 'AC' : 'PA'
                    );
                }
                $bestRuns[$identity->username] = $run['response']['guid'];
                \OmegaUp\Time::setTimeForTesting($startTime);
            }
            $login = self::login($contest['director']);
            $counts[] = self::countQueries(
                function () use ($contest, $login, &$ranking) {
                    $ranking = \OmegaUp\Controllers\Contest::apiReport(
                        new \OmegaUp\Request([
                            'auth_token' => $login->auth_token,
                            'contest_alias' => $contest['request']['alias'],
                        ])
                    )['ranking'];
                    return $ranking;
                }
            );
        }
        $this->assertSame($counts[0], $counts[1]);
        $this->assertCount(8, $ranking);
        foreach ($ranking as $contestant) {
            $this->assertSame(
                $bestRuns[$contestant['username']],
                $contestant['problems'][0]['run_details']['guid']
            );
        }
    }
}
