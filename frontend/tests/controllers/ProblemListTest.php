<?php
/**
 * Description of ProblemListTest
 */
class ProblemListTest extends \OmegaUp\Test\ControllerTestCase {
    public function setUp(): void {
        parent::setUp();

        \OmegaUp\Test\Factories\QualityNomination::initQualityReviewers();
        \OmegaUp\Test\Factories\QualityNomination::initTopicTags();

        $this->problemsMapping = [
            ['alias' => 'Caminos-en-rejilla', 'title' => 'Caminos en rejilla'],
            ['alias' => 'Caminos-', 'title' => 'Caminos'],
            ['alias' => 'Caminos-de-Bacho', 'title' => 'Caminos de Bacho'],
            ['alias' => 'Caminos-de-Fer-I', 'title' => 'Caminos de Fer I'],
            ['alias' => 'Caminos-cortos', 'title' => 'Caminos cortos'],
            ['alias' => 'Los-caminos-de-Al', 'title' => 'Los caminos de Al'],
            ['alias' => 'Caminos-N-buenos', 'title' => 'Caminos N-buenos'],
            ['alias' => 'Los-Caminos-de-la-Vida', 'title' => 'Los Caminos de la Vida'],
            ['alias' => 'CaminosAB', 'title' => 'CaminosAB'],
            ['alias' => 'S1-2020-Senior-CCC', 'title' => 'Velocidad del Correcaminos'],
            ['alias' => 'Caminos', 'title' => 'Caminos nuevos'],
        ];
    }

    protected $problemsMapping;

    /** @var list<string> */
    private const SOLVED_STATUS_VALUES = ['all', 'solved', 'attempted', 'unsolved'];

    /**
     * Forces the type of an already created submission to the given value.
     */
    private function setSubmissionType(
        string $guid,
        string $type
    ): void {
        $submission = \OmegaUp\DAO\Submissions::getByGuid($guid);
        if (is_null($submission)) {
            throw new \OmegaUp\Exceptions\NotFoundException('runNotFound');
        }
        $submission->type = $type;
        \OmegaUp\DAO\Submissions::update($submission);
    }

    /**
     * Creates a promoted problem owned by $identity when $own is true.
     *
     * @return array{problem: \OmegaUp\DAO\VO\Problems, request: \OmegaUp\Request}
     */
    private function createPromotedProblem(
        \OmegaUp\DAO\VO\Identities $identity,
        bool $own = false
    ): array {
        $params = new \OmegaUp\Test\Factories\ProblemParams([
            'visibility' => 'promoted',
        ]);
        if ($own) {
            $params->author = $identity;
        }
        return \OmegaUp\Test\Factories\Problem::createProblem($params);
    }

    /**
     * Returns the aliases in apiList() results for a given solved_status.
     *
     * @return list<string>
     */
    private function listAliasesForStatus(
        string $solvedStatus,
        \OmegaUp\DAO\VO\Identities $identity
    ): array {
        $login = self::login($identity);
        $response = \OmegaUp\Controllers\Problem::apiList(new \OmegaUp\Request([
            'auth_token' => $login->auth_token,
            'solved_status' => $solvedStatus,
            'rowcount' => 1000,
        ]));
        return array_map(
            fn ($problem) => $problem['alias'],
            $response['results']
        );
    }

    /**
     * Test getting a list of problems for an anonymous user while filtering
     * by multiple tags with require_all_tags = true.
     * This covers the IDENTITY_ANONYMOUS code path in byIdentityType() +
     * addTagFilter(), which was the source of slow queries
     */
    public function testProblemListWithMultipleTagsAnonymous() {
        $tags = [
            'problemTagArrays',
            'problemTagBigData',
            'problemTagGreedyAlgorithms',
            'problemTagCharsAndStrings',
        ];
        // problem[i] has tags[0..i], so:
        // problem[0]: 1 tag, problem[1]: 2 tags,
        // problem[2]: 3 tags, problem[3]: all 4 tags.
        $problemData = [];
        foreach (range(0, 3) as $i) {
            $problemData[$i] = \OmegaUp\Test\Factories\Problem::createProblem(
                new \OmegaUp\Test\Factories\ProblemParams([
                    'visibility' => 'promoted',
                ])
            );
            foreach (range(0, $i) as $j) {
                \OmegaUp\Test\Factories\Problem::addTag(
                    $problemData[$i],
                    $tags[$j],
                    public: 1
                );
            }
        }

        // Anonymous user exercises IDENTITY_ANONYMOUS path.
        // Three tags, require all: problem[2] and problem[3] have all three.
        $response = \OmegaUp\Controllers\Problem::apiList(new \OmegaUp\Request([
            'tag' => implode(',', [$tags[0], $tags[1], $tags[2]]),
            'require_all_tags' => true,
        ]));
        $this->assertCount(2, $response['results']);

        // Four tags, require all: only problem[3] has all four.
        $response = \OmegaUp\Controllers\Problem::apiList(new \OmegaUp\Request([
            'tag' => implode(',', $tags),
            'require_all_tags' => true,
        ]));
        $this->assertCount(1, $response['results']);
        $this->assertSame(
            $problemData[3]['request']['problem_alias'],
            $response['results'][0]['alias']
        );
    }

    /**
     * @return list<array{0: list<list<string>>, 1: list<string>, 2: list<string>, 3: list<int>}>
     */
    public function problemListWithExcludedTagsProvider(): array {
        return [
            // No included tags and one excluded tag.
            [
                [
                    ['problemTagArrays'],
                    ['problemTagBigData'],
                    ['problemTagArrays', 'problemTagBigData'],
                    ['problemTagGreedyAlgorithms'],
                ],
                [],
                ['problemTagBigData'],
                [0, 3],
            ],
            // One included tag and two excluded tags.
            [
                [
                    ['problemTagArrays'],
                    ['problemTagArrays', 'problemTagBigData'],
                    ['problemTagArrays', 'problemTagGreedyAlgorithms'],
                    ['problemTagArrays', 'problemTagBigData', 'problemTagGreedyAlgorithms'],
                ],
                ['problemTagArrays'],
                ['problemTagBigData', 'problemTagGreedyAlgorithms'],
                [0],
            ],
            // Two included tags and one excluded tag.
            [
                [
                    ['problemTagArrays', 'problemTagBigData'],
                    ['problemTagArrays', 'problemTagBigData', 'problemTagGreedyAlgorithms'],
                    ['problemTagArrays'],
                    ['problemTagBigData', 'problemTagGreedyAlgorithms'],
                ],
                ['problemTagArrays', 'problemTagBigData'],
                ['problemTagGreedyAlgorithms'],
                [0],
            ],
            // One included tag and no excluded tags.
            [
                [
                    ['problemTagArrays'],
                    ['problemTagArrays', 'problemTagBigData'],
                    ['problemTagBigData'],
                    ['problemTagArrays', 'problemTagGreedyAlgorithms'],
                ],
                ['problemTagArrays'],
                [],
                [0, 1, 3],
            ],
        ];
    }

    /**
     * @param list<list<string>> $problemTags
     * @param list<string> $includedTags
     * @param list<string> $excludedTags
     * @param list<int> $expectedProblemIndexes
     *
     * @dataProvider problemListWithExcludedTagsProvider
     */
    public function testProblemListWithExcludedTags(
        array $problemTags,
        array $includedTags,
        array $excludedTags,
        array $expectedProblemIndexes
    ) {
        $problemData = [];
        foreach ($problemTags as $i => $tags) {
            $problemData[$i] = \OmegaUp\Test\Factories\Problem::createProblem(
                new \OmegaUp\Test\Factories\ProblemParams([
                    'visibility' => 'promoted',
                ])
            );
            foreach ($tags as $tag) {
                \OmegaUp\Test\Factories\Problem::addTag(
                    $problemData[$i],
                    $tag,
                    public: 1
                );
            }
        }

        $response = \OmegaUp\Controllers\Problem::apiList(new \OmegaUp\Request([
            'tag' => $includedTags,
            'require_all_tags' => true,
            'excluded_tag' => $excludedTags,
            'rowcount' => 1000,
        ]));
        $expectedAliases = array_map(
            fn ($i) => $problemData[$i]['request']['problem_alias'],
            $expectedProblemIndexes
        );

        $this->assertEqualsCanonicalizing(
            $expectedAliases,
            array_column($response['results'], 'alias')
        );
    }

    /**
     * Gets the list of problems
     */
    public function testProblemList() {
        // Get 3 problems
        $n = 3;
        $problemData = [];
        foreach (range(0, $n - 1) as $i) {
            $problemData[$i] = \OmegaUp\Test\Factories\Problem::createProblem(
                new \OmegaUp\Test\Factories\ProblemParams([
                    'visibility' => 'promoted',
                ])
            );
        }

        // Get 1 problem private, should not appear
        $privateProblemData = \OmegaUp\Test\Factories\Problem::createProblem(
            new \OmegaUp\Test\Factories\ProblemParams([
                'visibility' => 'private',
            ])
        );

        ['identity' => $identity] = \OmegaUp\Test\Factories\User::createUser();
        $login = self::login($identity);
        $response = \OmegaUp\Controllers\Problem::apiList(
            new \OmegaUp\Request([
                'auth_token' => $login->auth_token,
            ])
        );

        // Check that all public problems are there
        foreach (range(0, $n - 1) as $i) {
            $count = 0;
            $problemAlias = $problemData[$i]['request']['problem_alias'];
            foreach ($response['results'] as $problemResponse) {
                $this->assertArrayHasKey(
                    'problem_id',
                    $problemResponse,
                    'Array should contain problem_id'
                );
                if ($problemResponse === 'ok') {
                    continue;
                }

                if ($problemResponse['alias'] === $problemAlias) {
                    $count++;
                }
            }
            if ($count != 1) {
                $this->fail("Problem {$problemAlias} is not exactly once.");
            }
        }

        // Check private problem is not there
        $exists = false;
        $problemAlias = $privateProblemData['request']['problem_alias'];
        foreach ($response['results'] as $problemResponse) {
            if ($problemResponse['alias'] === $problemAlias) {
                $exists = true;
                break;
            }
            // Check if quality_histogram and difficulty_histogram fields are
            // being returned also
            $this->assertTrue(
                array_key_exists(
                    'quality_histogram',
                    $problemResponse
                )
            );
            $this->assertTrue(
                array_key_exists(
                    'difficulty_histogram',
                    $problemResponse
                )
            );
        }

        if ($exists) {
            $this->fail("Private problem {$problemAlias} is in the list.");
        }
    }

    /**
     * Test getting a list of problems while filtering by tag.
     */
    public function testProblemListWithTags() {
        // Get 3 problems
        $problemsCount = 3;
        $tags = [
            'problemTagArrays',
            'problemTagBigData',
            'problemTagGreedyAlgorithms',
            'problemTagHashing',
            'problemTagMatrices',
            'problemTagMaxFlow',
            'problemTagMeetInTheMiddle',
            'problemTagNumberTheory',
        ];
        $problemData = [];
        foreach (range(0, $problemsCount - 1) as $i) {
            $problemData[$i] = \OmegaUp\Test\Factories\Problem::createProblem(
                new \OmegaUp\Test\Factories\ProblemParams([
                    'visibility' => 'promoted'
                ])
            );
            foreach (range(0, $i) as $j) {
                \OmegaUp\Test\Factories\Problem::addTag(
                    $problemData[$i],
                    $tags[$j],
                    public: 1
                );
            }
        }

        // Get 1 problem private, should not appear
        $privateProblemData = \OmegaUp\Test\Factories\Problem::createProblem(
            new \OmegaUp\Test\Factories\ProblemParams([
                'visibility' => 'private'
            ])
        );
        foreach (range(0, $problemsCount - 1) as $j) {
            \OmegaUp\Test\Factories\Problem::addTag(
                $privateProblemData,
                $tags[$j],
                public: 1
            );
        }

        ['identity' => $identity] = \OmegaUp\Test\Factories\User::createUser();
        $login = self::login($identity);

        // Test one tag at a time
        foreach (range(0, $problemsCount - 1) as $j) {
            $response = \OmegaUp\Controllers\Problem::apiList(new \OmegaUp\Request([
                'auth_token' => $login->auth_token,
                'tag' => $tags[$j],
            ]));
            // $problemsCount public problems but not the private problem that has
            // all tags. But only problems $j or later have tag $j.
            $this->assertCount($problemsCount - $j, $response['results']);
        }

        // Test multiple tags at a time
        $expectedTags = [];
        foreach (range(0, $problemsCount - 1) as $j) {
            $expectedTags[] = $tags[$j];
            $plainTags = implode(',', $expectedTags);

            $response = \OmegaUp\Controllers\Problem::apiList(new \OmegaUp\Request([
                'auth_token' => $login->auth_token,
                'tag' => $plainTags,
            ]));
            // $problemsCount public problems but not the private problem that has
            // all tags. But only problems $j or later have tags[0] through tags[$j].
            $this->assertCount($problemsCount - $j, $response['results']);
        }
    }

    /**
     * Test getting a list of problems using Problem Finder's filters:
     * - tags
     * - karel vs language
     * - difficulty range
     * - Sort by: quality vs points vs submissions
     */
    public function testProblemFinderSearch() {
        // Create 5 problems
        // - Even problems could be solved using Karel, odd ones don't
        // - Each one will have i tags, where i equals the number of the problem
        $n = 5;
        $karel_problem = 'kj,kp,rk,cpp11-gcc,c11-gcc'; // Karel problems should allow kj, kp AND rk extensions
        $tags = [
            'problemTagArrays',
            'problemTagBigData',
            'problemTagGreedyAlgorithms',
            'problemTagHashing',
            'problemTagMatrices',
            'problemTagMaxFlow',
            'problemTagMeetInTheMiddle',
            'problemTagNumberTheory',
        ];
        $problemData = [];
        for ($i = 0; $i < $n; $i++) {
            $problemData[$i] = \OmegaUp\Test\Factories\Problem::createProblem(new \OmegaUp\Test\Factories\ProblemParams([
                'visibility' => 'promoted',
                'languages' => $i % 2 == 0 ? $karel_problem : 'kj,cpp11-gcc,c11-gcc',
            ]));
            for ($j = 0; $j <= $i; $j++) {
                \OmegaUp\Test\Factories\Problem::addTag(
                    $problemData[$i],
                    $tags[$j],
                    1 /* public */
                );
            }
        }

        // 5 users are going to be created, each i user will solve i problems
        // and all users are going to send their feedback to the first problem
        $identities = [];
        $login = [];
        for ($i = 0; $i < 5; $i++) {
            ['identity' => $identities[$i]] = \OmegaUp\Test\Factories\User::createUser();
            for ($j = 0; $j <= $i; $j++) {
                $runData = \OmegaUp\Test\Factories\Run::createRunToProblem(
                    $problemData[$j],
                    $identities[$i]
                );
                \OmegaUp\Test\Factories\Run::gradeRun($runData);
            }
            $login[] = self::login($identities[$i]);
        }

        \OmegaUp\Test\Factories\QualityNomination::createSuggestion(
            $identities[0],
            $problemData[0]['request']['problem_alias'],
            4, // difficulty
            3, // quality
            [],
            false
        );

        \OmegaUp\Test\Factories\QualityNomination::createSuggestion(
            $identities[1],
            $problemData[0]['request']['problem_alias'],
            4, // difficulty
            4, // quality
            [],
            false
        );

        \OmegaUp\Test\Factories\QualityNomination::createSuggestion(
            $identities[2],
            $problemData[0]['request']['problem_alias'],
            4, // difficulty
            2, // quality
            [],
            false
        );

        \OmegaUp\Test\Factories\QualityNomination::createSuggestion(
            $identities[3],
            $problemData[0]['request']['problem_alias'],
            4, // difficulty
            4, // quality
            [],
            false
        );

        \OmegaUp\Test\Factories\QualityNomination::createSuggestion(
            $identities[4],
            $problemData[0]['request']['problem_alias'],
            4, // difficulty
            4, // quality
            [],
            false
        );

        \OmegaUp\Test\Utils::runAggregateFeedback();

        // Filter 0:
        // - Containing test-tag-0
        // - Only Karel problems
        // - No Difficulty Range - It must show all problems with the selected
        //                         tag and languages
        $response = \OmegaUp\Controllers\Problem::apiList(new \OmegaUp\Request([
            'auth_token' => $login[0]->auth_token,
            'tag' => $tags[0],
            'programming_languages' => 'kp,kj,rk',
        ]));
        $this->assertCount(3, $response['results']);

        // Filter 1:
        // - Containing tag-0
        // - Only Karel problems
        // - Difficulty between 0 and 3
        // - Sorted by popularity
        $response = \OmegaUp\Controllers\Problem::apiList(new \OmegaUp\Request([
            'auth_token' => $login[0]->auth_token,
            'tag' => $tags[0],
            'programming_languages' => 'kp,kj,rk',
            'difficulty_range' => '0,3',
            'order_by' => 'submissions',
        ]));
        $this->assertCount(2, $response['results']);
        $this->assertSame(
            $problemData[2]['request']['problem_alias'],
            $response['results'][0]['alias']
        );
        $this->assertSame(
            $problemData[4]['request']['problem_alias'],
            $response['results'][1]['alias']
        );

        // Filter 2:
        // - Containing tag-0 or/and tag-3
        // - Difficulty between 0 and 4
        // - Sorted by quality
        $response = \OmegaUp\Controllers\Problem::apiList(new \OmegaUp\Request([
            'auth_token' => $login[0]->auth_token,
            'tag' => "$tags[0],$tags[3]",
            'require_all_tags' => false,
            'difficulty_range' => '0,4',
            'order_by' => 'quality',
        ]));
        $this->assertCount(5, $response['results']);
        $this->assertSame(
            $problemData[0]['request']['problem_alias'],
            $response['results'][0]['alias']
        );

        // Filter 3:
        // - Containing tag-2 or/and tag-3
        // - Only karel
        // - Difficulty between 2 and 4
        // - Sorted by quality
        $response = \OmegaUp\Controllers\Problem::apiList(new \OmegaUp\Request([
            'auth_token' => $login[0]->auth_token,
            'tag' => [$tags[2], $tags[3]],
            'require_all_tags' => false,
            'difficulty_range' => '1,4',
            'order_by' => 'quality',
        ]));
        $this->assertEmpty($response['results']);
    }

    /**
     * Test that the only_karel filter returns all Karel problems, including
     * legacy problems (which allow kp and kj) and ReKarel problems (which only
     * allow rk).
     */
    public function testOnlyKarelFilterReturnsLegacyAndReKarelProblems() {
        $legacy = \OmegaUp\Test\Factories\Problem::createProblem(
            new \OmegaUp\Test\Factories\ProblemParams([
                'visibility' => 'promoted',
                'languages' => 'kp,kj',
            ])
        );
        $rekarel = \OmegaUp\Test\Factories\Problem::createProblem(
            new \OmegaUp\Test\Factories\ProblemParams([
                'visibility' => 'promoted',
                'languages' => 'rk',
            ])
        );
        $nonKarel = \OmegaUp\Test\Factories\Problem::createProblem(
            new \OmegaUp\Test\Factories\ProblemParams([
                'visibility' => 'promoted',
                'languages' => 'cpp11-gcc',
            ])
        );

        ['identity' => $identity] = \OmegaUp\Test\Factories\User::createUser();

        $response = \OmegaUp\Controllers\Problem::apiList(new \OmegaUp\Request([
            'auth_token' => self::login($identity)->auth_token,
            'only_karel' => true,
        ]));

        $aliases = array_map(
            fn (array $problem) => $problem['alias'],
            $response['results']
        );
        $this->assertContains(
            $legacy['request']['problem_alias'],
            $aliases
        );
        $this->assertContains(
            $rekarel['request']['problem_alias'],
            $aliases
        );
        $this->assertNotContains(
            $nonKarel['request']['problem_alias'],
            $aliases
        );
    }
    /**
     * Tests problem lists when searching by tag when tags are not public.
     */
    public function testProblemListWithPrivateTags() {
        [
            'identity' => $identityAdmin
        ] = \OmegaUp\Test\Factories\User::createAdminUser(
            new \OmegaUp\Test\Factories\UserParams(
                ['username' => 'admin']
            )
        );
        ['identity' => $identityA] = \OmegaUp\Test\Factories\User::createUser(
            new \OmegaUp\Test\Factories\UserParams(
                ['username' => 'user_a']
            )
        );
        ['identity' => $identityB] = \OmegaUp\Test\Factories\User::createUser(
            new \OmegaUp\Test\Factories\UserParams(
                ['username' => 'user_b']
            )
        );
        ['identity' => $otherIdentity] = \OmegaUp\Test\Factories\User::createUser(
            new \OmegaUp\Test\Factories\UserParams(
                ['username' => 'other']
            )
        );

        $problem = \OmegaUp\Test\Factories\Problem::createProblem(new \OmegaUp\Test\Factories\ProblemParams([
            'visibility' => 'promoted',
            'author' => $identityAdmin
        ]));
        $private_problem = \OmegaUp\Test\Factories\Problem::createProblem(new \OmegaUp\Test\Factories\ProblemParams([
            'visibility' => 'private',
            'author' => $identityAdmin
        ]));
        $problem_a = \OmegaUp\Test\Factories\Problem::createProblem(new \OmegaUp\Test\Factories\ProblemParams([
            'visibility' => 'promoted',
            'author' => $identityA
        ]));
        $private_problem_a = \OmegaUp\Test\Factories\Problem::createProblem(new \OmegaUp\Test\Factories\ProblemParams([
            'visibility' => 'private',
            'author' => $identityA
        ]));
        $problem_b = \OmegaUp\Test\Factories\Problem::createProblem(new \OmegaUp\Test\Factories\ProblemParams([
            'visibility' => 'promoted',
            'author' => $identityB
        ]));
        $private_problem_b = \OmegaUp\Test\Factories\Problem::createProblem(new \OmegaUp\Test\Factories\ProblemParams([
            'visibility' => 'private',
            'author' => $identityB
        ]));

        $all_problems = [$problem, $private_problem,
                         $problem_a, $private_problem_a, $problem_b, $private_problem_b];
        // Tag each problem with 3 private tags.
        foreach ($all_problems as $problem) {
            \OmegaUp\Test\Factories\Problem::addTag(
                $problem,
                'problemTagArrays',
                1 /* public */
            );
            \OmegaUp\Test\Factories\Problem::addTag(
                $problem,
                'problemTagBigData',
                1 /* public */
            );
            \OmegaUp\Test\Factories\Problem::addTag(
                $problem,
                'c',
                0 /* public */
            );
        }

        $all_users = [$identityAdmin, $identityA, $identityB, $otherIdentity];
        $tag_a_results = [
            6,      // admin user can see all 6 problems
            4,      // User A sees 3 public problems and private_problem_a
            4,      // User B sees 3 public problems and private_problem_b
            3,      // Random user sees only 3 public problems
        ];
        // Same thing when searching for tags "problemTagArrays" and "problemTagBigData", since tags problemTagArrays and problemTagBigData are public
        $tag_ab_results = $tag_a_results;
        // But searching for tags "problemTagArrays" and "c" won't give other users' problems
        // because tag "c" is private.
        $tag_ac_results = [
            6,      // admin can still see all problems
            2,      // User a can only see their 2 problems
            2,      // User b can only see their own 2 problems
            0,      // Random user can't see any problem at all
        ];
        for ($i = 0; $i < 4; $i++) {
            $login = self::login($all_users[$i]);

            $response = \OmegaUp\Controllers\Problem::apiList(new \OmegaUp\Request([
                'auth_token' => $login->auth_token,
                'tag' => 'problemTagArrays',
            ]));
            $this->assertCount($tag_a_results[$i], $response['results']);

            $response = \OmegaUp\Controllers\Problem::apiList(new \OmegaUp\Request([
                'auth_token' => $login->auth_token,
                'tag' => 'problemTagArrays,problemTagBigData',
            ]));
            $this->assertCount($tag_ab_results[$i], $response['results']);

            $response = \OmegaUp\Controllers\Problem::apiList(new \OmegaUp\Request([
                'auth_token' => $login->auth_token,
                'tag' => 'problemTagArrays,c',
            ]));
            $this->assertCount($tag_ac_results[$i], $response['results']);
        }
    }
    /**
     * Limit the output to one problem we know
     */
    public function testLimitOffset() {
        // Get 3 problems
        $n = 3;
        $problemData = [];
        for ($i = 0; $i < $n; $i++) {
            $problemData[$i] = \OmegaUp\Test\Factories\Problem::createProblem(new \OmegaUp\Test\Factories\ProblemParams([
                'visibility' => 'promoted'
            ]));
        }

        ['identity' => $identity] = \OmegaUp\Test\Factories\User::createUser();
        $login = self::login($identity);
        $response = \OmegaUp\Controllers\Problem::apiList(new \OmegaUp\Request([
            'auth_token' => $login->auth_token,
            'rowcount' => 1,
            'offset' => 1,
        ]));
        $this->assertCount(1, $response['results']);
        $this->assertSame(
            $problemData[1]['request']['problem_alias'],
            $response['results'][0]['alias']
        );
    }

    /**
     * The author should see his problems as well
     *
     */
    public function testPrivateProblemsShowToAuthor() {
        ['identity' => $identity] = \OmegaUp\Test\Factories\User::createUser();
        ['identity' => $anotherIdentity] = \OmegaUp\Test\Factories\User::createUser();

        \OmegaUp\Test\Factories\Problem::createProblem(new \OmegaUp\Test\Factories\ProblemParams([
            'visibility' => 'promoted',
            'author' => $identity
        ]));
        $problemDataPrivate = \OmegaUp\Test\Factories\Problem::createProblem(new \OmegaUp\Test\Factories\ProblemParams([
            'visibility' => 'private',
            'author' => $identity
        ]));
        \OmegaUp\Test\Factories\Problem::createProblem(new \OmegaUp\Test\Factories\ProblemParams([
            'visibility' => 'private',
            'author' => $anotherIdentity
        ]));

        $login = self::login($identity);
        $response = \OmegaUp\Controllers\Problem::apiList(new \OmegaUp\Request([
            'auth_token' => $login->auth_token,
        ]));

        $this->assertArrayContainsInKey(
            $response['results'],
            'alias',
            $problemDataPrivate['request']['problem_alias']
        );
    }

    /**
     * The author should see his problems as well
     *
     */
    public function testAllPrivateProblemsShowToAdmin() {
        ['identity' => $identity] = \OmegaUp\Test\Factories\User::createUser();

        \OmegaUp\Test\Factories\Problem::createProblem(new \OmegaUp\Test\Factories\ProblemParams([
            'visibility' => 'promoted',
            'author' => $identity
        ]));
        $problemDataPrivate = \OmegaUp\Test\Factories\Problem::createProblem(new \OmegaUp\Test\Factories\ProblemParams([
            'visibility' => 'private',
            'author' => $identity
        ]));

        ['identity' => $identityAdmin] = \OmegaUp\Test\Factories\User::createAdminUser();

        $login = self::login($identityAdmin);
        $response = \OmegaUp\Controllers\Problem::apiList(new \OmegaUp\Request([
            'auth_token' => $login->auth_token,
        ]));

        $this->assertArrayContainsInKey(
            $response['results'],
            'alias',
            $problemDataPrivate['request']['problem_alias']
        );
    }

    /**
     * An added admin should see those problems as well
     */
    public function testAllPrivateProblemsShowToAddedAdmin() {
        ['identity' => $identity] = \OmegaUp\Test\Factories\User::createUser();

        $problemDataPrivate = \OmegaUp\Test\Factories\Problem::createProblem(new \OmegaUp\Test\Factories\ProblemParams([
            'visibility' => 'private',
            'author' => $identity
        ]));

        ['identity' => $addedIdentityAdmin] = \OmegaUp\Test\Factories\User::createUser();

        $adminLogin = self::login($addedIdentityAdmin);
        $r = new \OmegaUp\Request([
            'auth_token' => $adminLogin->auth_token,
        ]);

        // Should not be contained in problem list.
        $response = \OmegaUp\Controllers\Problem::apiList($r);
        $this->assertArrayNotContainsInKey(
            $response['results'],
            'alias',
            $problemDataPrivate['request']['problem_alias']
        );

        $login = self::login($identity);
        $response = \OmegaUp\Controllers\Problem::apiAddAdmin(new \OmegaUp\Request([
            'auth_token' => $login->auth_token,
            'problem_alias' => $problemDataPrivate['request']['problem_alias'],
            'usernameOrEmail' => $addedIdentityAdmin->username,
        ]));

        // Now it should be visible.
        $response = \OmegaUp\Controllers\Problem::apiList($r);
        $this->assertArrayContainsInKey(
            $response['results'],
            'alias',
            $problemDataPrivate['request']['problem_alias']
        );
    }

    /**
     * An added admin group should see those problems as well
     */
    public function testAllPrivateProblemsShowToAddedAdminGroup() {
        ['identity' => $identity] = \OmegaUp\Test\Factories\User::createUser();

        $problemDataPrivate = \OmegaUp\Test\Factories\Problem::createProblem(
            new \OmegaUp\Test\Factories\ProblemParams([
                'visibility' => 'private',
                'author' => $identity,
            ])
        );
        $alias = $problemDataPrivate['request']['problem_alias'];

        [
            'identity' => $addedIdentityAdmin,
        ] = \OmegaUp\Test\Factories\User::createUser();

        $login = self::login($addedIdentityAdmin);
        $r = new \OmegaUp\Request([
            'auth_token' => $login->auth_token,
        ]);

        // Should not be contained in problem list.
        $response = \OmegaUp\Controllers\Problem::apiList($r);
        $this->assertArrayNotContainsInKey(
            $response['results'],
            'alias',
            $alias
        );

        $response = \OmegaUp\Controllers\Problem::apiAdminList($r);
        $this->assertArrayNotContainsInKey(
            $response['problems'],
            'alias',
            $alias
        );
        foreach ($response['problems'] as $problem) {
            $this->assertArrayHasKey(
                'problem_id',
                $problem,
                'Array should contain problem_id'
            );
        }

        $authorLogin = self::login($identity);
        $group = \OmegaUp\Test\Factories\Groups::createGroup(
            $identity,
            null,
            null,
            null,
            $authorLogin
        );
        \OmegaUp\Test\Factories\Groups::addUserToGroup(
            $group,
            $addedIdentityAdmin,
            $authorLogin
        );
        \OmegaUp\Test\Factories\Groups::addUserToGroup(
            $group,
            $identity,
            $authorLogin
        );

        $response = \OmegaUp\Controllers\Problem::apiAddGroupAdmin(
            new \OmegaUp\Request([
                'auth_token' => $authorLogin->auth_token,
                'problem_alias' => $problemDataPrivate['request']['problem_alias'],
                'group' => $group['group']->alias,
            ])
        );

        // Grant access through all three permission paths simultaneously:
        // ownership, a direct admin role, and an admin role through a group.
        \OmegaUp\Controllers\Problem::apiAddAdmin(new \OmegaUp\Request([
            'auth_token' => $authorLogin->auth_token,
            'problem_alias' => $problemDataPrivate['request']['problem_alias'],
            'usernameOrEmail' => $identity->username,
        ]));

        $adminedProblems = \OmegaUp\DAO\Problems::getAllProblemsAdminedByIdentity(
            $identity->identity_id,
            1,
            10
        );
        $this->assertSame(1, $adminedProblems['count']);
        $this->assertCount(1, $adminedProblems['problems']);
        $this->assertSame(
            $problemDataPrivate['problem']->problem_id,
            $adminedProblems['problems'][0]->problem_id
        );

        // Now it should be visible.
        $response = \OmegaUp\Controllers\Problem::apiList($r);
        $this->assertArrayContainsInKeyExactlyOnce(
            $response['results'],
            'alias',
            $alias
        );

        $response = \OmegaUp\Controllers\Problem::apiAdminList($r);
        $this->assertArrayContainsInKeyExactlyOnce(
            $response['problems'],
            'alias',
            $alias
        );

        $response = \OmegaUp\Controllers\Problem::apiAdminList(
            new \OmegaUp\Request([
                'auth_token' => $authorLogin->auth_token,
                'page_size' => 1,
            ])
        );
        $nextPage = end($response['pagerItems']);
        $this->assertSame('disabled', $nextPage['class']);
    }

    /**
     * Authors with admin groups should only see each problem once.
     */
    public function testAuthorOnlySeesProblemsOnce() {
        ['identity' => $authorIdentity] = \OmegaUp\Test\Factories\User::createUser();

        $problemDataPrivate = \OmegaUp\Test\Factories\Problem::createProblem(new \OmegaUp\Test\Factories\ProblemParams([
            'visibility' => 'private',
            'author' => $authorIdentity
        ]));
        $alias = $problemDataPrivate['request']['problem_alias'];

        $authorLogin = self::login($authorIdentity);
        $group = \OmegaUp\Test\Factories\Groups::createGroup(
            $authorIdentity,
            null,
            null,
            null,
            $authorLogin
        );
        ['identity' => $identity] = \OmegaUp\Test\Factories\User::createUser();
        \OmegaUp\Test\Factories\Groups::addUserToGroup(
            $group,
            $identity,
            $authorLogin
        );
        \OmegaUp\Test\Factories\Groups::addUserToGroup(
            $group,
            $authorIdentity,
            $authorLogin
        );

        $response = \OmegaUp\Controllers\Problem::apiAddGroupAdmin(new \OmegaUp\Request([
            'auth_token' => $authorLogin->auth_token,
            'problem_alias' => $problemDataPrivate['request']['problem_alias'],
            'group' => $group['group']->alias,
        ]));

        // It should be visible just once.
        $r = new \OmegaUp\Request([
            'auth_token' => $authorLogin->auth_token,
        ]);
        $response = \OmegaUp\Controllers\Problem::apiList($r);
        $this->assertArrayContainsInKeyExactlyOnce(
            $response['results'],
            'alias',
            $alias
        );

        $response = \OmegaUp\Controllers\Problem::apiAdminList($r);
        $this->assertArrayContainsInKeyExactlyOnce(
            $response['problems'],
            'alias',
            $alias
        );
    }

    public function testListForSysAdmin() {
        ['identity' => $adminUserIdentity] = \OmegaUp\Test\Factories\User::createAdminUser();

        $n = 3;
        $problemData = [];
        for ($i = 0; $i < $n; $i++) {
            $problemData[$i] = \OmegaUp\Test\Factories\Problem::createProblem();
        }

        $login = self::login($adminUserIdentity);
        // Make indexed search data visible to FULLTEXT queries.
        \OmegaUp\Test\Utils::commit();
        $response = \OmegaUp\Controllers\Problem::apiAdminList(
            new \OmegaUp\Request([
                'auth_token' => $login->auth_token,
            ])
        );
        $this->assertCount($n, $response['problems']);

        $response = \OmegaUp\Controllers\Problem::apiAdminList(
            new \OmegaUp\Request([
                'auth_token' => $login->auth_token,
                'query' => $problemData[0]['request']['problem_alias'],
            ])
        );
        $this->assertCount(1, $response['problems']);
    }

    /**
     * An author that belongs to an admin group should not see repeated problems.
     */
    public function testPublicProblemsPlusAddedAdminGroup() {
        ['identity' => $authorIdentity] = \OmegaUp\Test\Factories\User::createUser();
        ['identity' => $helperIdentity] = \OmegaUp\Test\Factories\User::createUser();

        $problemDataPrivate = \OmegaUp\Test\Factories\Problem::createProblem(new \OmegaUp\Test\Factories\ProblemParams([
            'visibility' => 'promoted',
            'author' => $authorIdentity
        ]));

        $group = \OmegaUp\Test\Factories\Groups::createGroup($authorIdentity);
        \OmegaUp\Test\Factories\Groups::addUserToGroup($group, $helperIdentity);

        $login = self::login($authorIdentity);
        $response = \OmegaUp\Controllers\Problem::apiAddGroupAdmin(new \OmegaUp\Request([
            'auth_token' => $login->auth_token,
            'problem_alias' => $problemDataPrivate['request']['problem_alias'],
            'group' => $group['group']->alias,
        ]));

        // This should be visible exactly once.
        $response = \OmegaUp\Controllers\Problem::apiList(new \OmegaUp\Request([
            'auth_token' => $login->auth_token,
        ]));
        $this->assertArrayContainsInKeyExactlyOnce(
            $response['results'],
            'alias',
            $problemDataPrivate['request']['problem_alias']
        );
    }

    /**
     * Test myList API
     */
    public function testMyList() {
        // Get 3 problems
        ['identity' => $identity] = \OmegaUp\Test\Factories\User::createUser();
        $n = 3;
        $problemData = [];
        for ($i = 0; $i < $n; $i++) {
            $problemData[$i] = \OmegaUp\Test\Factories\Problem::createProblem(new \OmegaUp\Test\Factories\ProblemParams([
                'visibility' => 'promoted',
                'author' => $identity
            ]));
        }

        $login = self::login($identity);
        $response = \OmegaUp\Controllers\Problem::apiMyList(new \OmegaUp\Request([
            'auth_token' => $login->auth_token,
        ]));
        $this->assertSame(3, count($response['problems']));

        $response = \OmegaUp\Controllers\Problem::apiMyList(new \OmegaUp\Request([
            'auth_token' => $login->auth_token,
            'query' => $problemData[2]['request']['problem_alias'],
        ]));
        $this->assertSame(1, count($response['problems']));
        $this->assertSame(
            $problemData[2]['request']['problem_alias'],
            $response['problems'][0]['title']
        );
    }

    /**
     * A PHPUnit data provider for some problems used in different scenarios.
     *
     * @return list<array:{0: string, 1: bool, 2: bool, 3: string, 4: bool}>
     */
    public function problemProvider(): array {
        // Create 6 problems which each one is used in a different way:
        // 1. Problem with no runs and it doesn't belong to a contest nor an assignment
        // 2. Problem with no runs and it belongs to a contest
        // 3. Problem with no runs and it belongs to an assignment
        // 4. Problem with runs and it doesn't belong to a contest nor an assignment
        // 5. Problem with runs and it belongs to a contest
        // 6. Problem with runs and it belongs to an assignment
        return [
            ['noRunsNoContestNoAssignment', true,  false, 'none',    true],
            ['noRunsContest',               true,  false, 'contest', false],
            ['noRunsAssignment',            true,  false, 'course',  false],
            ['runsNoContestNoAssignment',   true,  true,  'none',    false],
            ['runsContest',                 true,  true,  'contest', false],
            ['runsAssignment',              true,  true,  'course',  false],
            ['noRunsNoContestNoAssignment', false, false, 'none',    true],
            ['noRunsContest',               false, false, 'contest', false],
            ['noRunsAssignment',            false, false, 'course',  false],
            ['runsNoContestNoAssignment',   false, true,  'none',    false],
            ['runsContest',                 false, true,  'contest', false],
            ['runsAssignment',              false, true,  'course',  false],
        ];
    }

    /**
     * Test myList API
     *
     * @dataProvider problemProvider
     */
    public function testPrepareProblemToRemoveMyList(
        string $problemAlias,
        bool $adminedByMe,
        bool $hasRuns,
        string $problemType,
        bool $expectedCanBeRemoved
    ) {
        // Create an admin and a student
        ['identity' => $admin] = \OmegaUp\Test\Factories\User::createUser();
        ['identity' => $student] = \OmegaUp\Test\Factories\User::createUser();

        $problemData = \OmegaUp\Test\Factories\Problem::createProblem(
            new \OmegaUp\Test\Factories\ProblemParams([
                'author' => $admin,
                'alias' => $problemAlias,
            ])
        );

        if ($problemType === 'contest') {
            // Create a contest
            $contestData = \OmegaUp\Test\Factories\Contest::createContest();
            // Add problem to the contest
            \OmegaUp\Test\Factories\Contest::addProblemToContest(
                $problemData,
                $contestData
            );

            // Add a student to the contest
            \OmegaUp\Test\Factories\Contest::addUser($contestData, $student);

            // Student opens the contest
            $login = self::login($student);

            $response = \OmegaUp\Controllers\Contest::apiOpen(
                new \OmegaUp\Request([
                    'auth_token' => $login->auth_token,
                    'contest_alias' => $contestData['request']['alias']
                ])
            );

            if ($hasRuns) {
                // Student creates a run for problem
                $runData = \OmegaUp\Test\Factories\Run::createRun(
                    $problemData,
                    $contestData,
                    $student
                );
            }
        } elseif ($problemType === 'course') {
            // Login as admin
            $adminLogin = self::login($admin);

            // Create a course with one assignment
            $courseData = \OmegaUp\Test\Factories\Course::createCourseWithOneAssignment(
                $admin,
                $adminLogin
            );

            // Add problem to the assignment
            \OmegaUp\Test\Factories\Course::addProblemsToAssignment(
                $adminLogin,
                $courseData['course_alias'],
                $courseData['assignment_alias'],
                [$problemData]
            );

            // Add a student to the course
            \OmegaUp\Test\Factories\Course::addStudentToCourse(
                $courseData,
                $student
            );

            if ($hasRuns) {
                // Student creates a run for problem
                $runData = \OmegaUp\Test\Factories\Run::createAssignmentRun(
                    $courseData['course_alias'],
                    $courseData['assignment_alias'],
                    $problemData,
                    $student
                );
            }
        } elseif ($hasRuns) {
            // Student creates a run for problem
            $runData = \OmegaUp\Test\Factories\Run::createRunToProblem(
                $problemData,
                $student
            );
        }

        if ($hasRuns) {
            // The run is graded
            \OmegaUp\Test\Factories\Run::gradeRun($runData);
        }

        // Login as admin
        $adminLogin = self::login($admin);

        if ($adminedByMe) {
            $response = \OmegaUp\Controllers\Problem::apiAdminList(
                new \OmegaUp\Request([
                    'auth_token' => $adminLogin->auth_token,
                ])
            )['problems'];
        } else {
            $response = \OmegaUp\Controllers\Problem::apiMyList(
                new \OmegaUp\Request([
                    'auth_token' => $adminLogin->auth_token,
                ])
            )['problems'];
        }

        $canBeRemoved = array_filter(
            $response,
            fn($problem) => $problem['alias'] === $problemAlias
        )[0]['can_be_removed'];

        $this->assertSame($canBeRemoved, $expectedCanBeRemoved);
    }

    /**
     * Logged-in users will have their best scores for all problems
     */
    public function testListContainsScores() {
        ['identity' => $identity] = \OmegaUp\Test\Factories\User::createUser();

        $problemData = \OmegaUp\Test\Factories\Problem::createProblem();
        \OmegaUp\Test\Factories\Problem::createProblem();
        $problemDataDecimal = \OmegaUp\Test\Factories\Problem::createProblem();

        $runData = \OmegaUp\Test\Factories\Run::createRunToProblem(
            $problemData,
            $identity
        );
        \OmegaUp\Test\Factories\Run::gradeRun($runData);

        $runDataDecimal = \OmegaUp\Test\Factories\Run::createRunToProblem(
            $problemDataDecimal,
            $identity
        );
        \OmegaUp\Test\Factories\Run::gradeRun($runDataDecimal, '.123456', 'PA');

        $login = self::login($identity);
        $response = \OmegaUp\Controllers\Problem::apiList(new \OmegaUp\Request([
            'auth_token' => $login->auth_token,
        ]));

        // Validate results
        foreach ($response['results'] as $responseProblem) {
            if ($responseProblem['alias'] === $problemData['request']['problem_alias']) {
                if ($responseProblem['score'] != 100.00) {
                    $this->fail('Expected to see 100 score for this problem');
                }
            } elseif ($responseProblem['alias'] === $problemDataDecimal['request']['problem_alias']) {
                if ($responseProblem['score'] != 12.35) {
                    $this->fail('Expected to see 12.34 score for this problem');
                }
            } else {
                if ($responseProblem['score'] != 0) {
                    $this->fail('Expected to see 0 score for this problem');
                }
            }
        }
    }

    /**
     * Test that non-logged in users dont have score set
     */
    public function testListScoresForNonLoggedIn() {
        \OmegaUp\Test\Factories\Problem::createProblem();

        $response = \OmegaUp\Controllers\Problem::apiList(
            new \OmegaUp\Request()
        );

        // Validate results
        foreach ($response['results'] as $responseProblem) {
            $this->assertSame(
                0.0,
                $responseProblem['score'],
                'Expecting score to be not set for non-logged in users'
            );
        }
    }

    /**
     * Test List API with query param
     */
    public function testListWithAliasQuery() {
        $problemDataPublic = \OmegaUp\Test\Factories\Problem::createProblem(
            new \OmegaUp\Test\Factories\ProblemParams([
                'visibility' => 'promoted',
            ])
        );
        $problemDataPrivate = \OmegaUp\Test\Factories\Problem::createProblem(
            new \OmegaUp\Test\Factories\ProblemParams([
                'visibility' => 'private',
            ])
        );

        ['identity' => $identity] = \OmegaUp\Test\Factories\User::createUser();
        $userLogin = self::login($identity);
        // Make indexed search data visible to FULLTEXT queries.
        \OmegaUp\Test\Utils::commit();

        // Expect public problem only
        $response = \OmegaUp\Controllers\Problem::apiList(new \OmegaUp\Request([
            'auth_token' => $userLogin->auth_token,
            'query' => substr($problemDataPublic['request']['title'], 2, 8),
        ]));
        $this->assertArrayContainsInKey(
            $response['results'],
            'alias',
            $problemDataPublic['request']['problem_alias']
        );

        // Expect 0 problems, matches are private for $user
        $response = \OmegaUp\Controllers\Problem::apiList(new \OmegaUp\Request([
            'auth_token' => $userLogin->auth_token,
            'query' => substr($problemDataPrivate['request']['title'], 2, 8),
        ]));
        $this->assertArrayNotContainsInKey(
            $response['results'],
            'alias',
            $problemDataPublic['request']['problem_alias']
        );

        // Expect 1 problem, admin can see private problem
        {
            ['identity' => $identityAdmin] = \OmegaUp\Test\Factories\User::createAdminUser();
            $adminLogin = self::login($identityAdmin);
            $response = \OmegaUp\Controllers\Problem::apiList(new \OmegaUp\Request([
                'auth_token' => $adminLogin->auth_token,
                'query' => substr(
                    $problemDataPrivate['request']['title'],
                    2,
                    5
                ),
            ]));
            $this->assertArrayContainsInKey(
                $response['results'],
                'alias',
                $problemDataPrivate['request']['problem_alias']
            );
        }

        // Expect public problem only
        $response = \OmegaUp\Controllers\Problem::apiList(new \OmegaUp\Request([
            'auth_token' => $userLogin->auth_token,
        ]));
        $this->assertArrayContainsInKey(
            $response['results'],
            'alias',
            $problemDataPublic['request']['problem_alias']
        );
    }

    /**
     * Test 'page', 'order_by' and 'sort_order' parameters of the apiList() method, and search by title.
     */
    public function testProblemListPager() {
        // Create a user and some problems with submissions for the tests.
        ['identity' => $identity] = \OmegaUp\Test\Factories\User::createUser();

        $problemData = [];
        for ($i = 0; $i < 6; $i++) {
            $problemData[$i] = \OmegaUp\Test\Factories\Problem::createProblem(new \OmegaUp\Test\Factories\ProblemParams([
                'visibility' => 'promoted'
            ]));
            $runs = $i / 2;
            for ($r = 0; $r < $runs; $r++) {
                $runData = \OmegaUp\Test\Factories\Run::createRunToProblem(
                    $problemData[$i],
                    $identity
                );
                $points = rand(0, 100);
                $verdict = 'WA';
                if ($points > 0) {
                    $verdict = ($points == 100) ? 'AC' : 'PA';
                }

                \OmegaUp\Test\Factories\Run::gradeRun(
                    $runData,
                    $points / 100,
                    $verdict
                );
            }
        }

        $pageSize = 2;

        $login = self::login($identity);
        // Make indexed search data visible to FULLTEXT queries.
        \OmegaUp\Test\Utils::commit();
        $response = \OmegaUp\Controllers\Problem::apiList(new \OmegaUp\Request([
            'auth_token' => $login->auth_token,
        ]));

        // Test search by title
        $titles = [];
        foreach ($response['results'] as $problem) {
            array_push($titles, $problem['title']);
        }
        foreach ($titles as $title) {
            $response = \OmegaUp\Controllers\Problem::apiList(new \OmegaUp\Request([
                'auth_token' => $login->auth_token,
                'rowcount' => $pageSize,
                'query' => $title,
            ]));
            $this->assertTrue(count($response['results']) == 1);
            $this->assertTrue($title === $response['results'][0]['title']);
        }

        $response = \OmegaUp\Controllers\Problem::apiList(new \OmegaUp\Request([
                'auth_token' => $login->auth_token,
                'rowcount' => $pageSize,
        ]));
        $total = $response['total'];
        $pages = intval(($total + $pageSize - 1) / $pageSize);

        // The following tests will try the different scenarios that can occur
        // with the additions of the three features to apiList(), that is, paging,
        // order by column and order mode: Call apiList() with and without
        // pagination, for each allowed ordering and each possible order mode.
        $sortOrderTypes = ['asc', 'desc'];
        $columns = ['title', 'quality', 'difficulty', 'ratio', 'points', 'score'];
        for ($paging = 0; $paging <= 1; $paging++) {
            foreach ($columns as $col) {
                foreach ($sortOrderTypes as $sortOrder) {
                    $first = null;
                    $last = null;
                    if ($paging == 1) {
                        $response = \OmegaUp\Controllers\Problem::apiList(new \OmegaUp\Request([
                            'auth_token' => $login->auth_token,
                            'rowcount' => $pageSize,
                            'sort_order' => $sortOrder,
                            'order_by' => $col,
                            'page' => 1,
                        ]));
                        $first = $response['results'];
                        $response = \OmegaUp\Controllers\Problem::apiList(new \OmegaUp\Request([
                            'auth_token' => $login->auth_token,
                            'rowcount' => $pageSize,
                            'sort_order' => $sortOrder,
                            'order_by' => $col,
                            'page' => $pages,
                        ]));
                        $last = $response['results'];

                        // Test number of problems per page
                        $this->assertSame($pageSize, count($first));
                    } else {
                        $response = \OmegaUp\Controllers\Problem::apiList(new \OmegaUp\Request([
                            'auth_token' => $login->auth_token,
                            'rowcount' => $pageSize,
                            'sort_order' => $sortOrder,
                            'order_by' => $col,
                        ]));
                        $first = $response['results'];
                        $last = $first;
                    }

                    $i = 0;
                    $j = count($last) - 1;
                    if ($col === 'title') {
                        $comp = strcmp($first[$i]['title'], $last[$j]['title']);
                        if ($sortOrder === 'asc') {
                            $this->assertTrue($comp <= 0);
                        } else {
                            $this->assertTrue($comp >= 0);
                        }
                    } elseif ($col === 'difficulty' || $col === 'quality') {
                        if ($sortOrder === 'asc') {
                            $this->assertGreaterThanOrEqual(
                                $last[$j][$col],
                                $first[$i][$col]
                            );
                        } else {
                            // Problems with null difficulty / quality are
                            // sorted later.
                            if (!is_null($last[$j][$col])) {
                                $this->assertLessThanOrEqual(
                                    $last[$j][$col],
                                    $first[$i][$col]
                                );
                            } else {
                                $this->assertGreaterThanOrEqual(
                                    $last[$j][$col],
                                    $first[$i][$col]
                                );
                            }
                        }
                    } else {
                        if ($sortOrder === 'asc') {
                            $this->assertTrue(
                                $first[$i][$col] <= $last[$j][$col]
                            );
                        } else {
                            $this->assertTrue(
                                $first[$i][$col] >= $last[$j][$col]
                            );
                        }
                    }
                }
            }
        }
    }

    /**
     * Test getting the list of Problems unsolved by some user.
     */
    public function testListUnsolvedProblemsByUser() {
        ['user' => $user, 'identity' => $identity] = \OmegaUp\Test\Factories\User::createUser();
        /* Five different problems, each variable has its expected final verdict as suffix */
        $problemDataAC = \OmegaUp\Test\Factories\Problem::createProblem();
        $problemDataAC2 = \OmegaUp\Test\Factories\Problem::createProblem();
        $problemDataWA = \OmegaUp\Test\Factories\Problem::createProblem();
        $problemDataPE = \OmegaUp\Test\Factories\Problem::createProblem();

        /*----------------- Different runs for each problem -----------------*/
        // problemDataWA will have only one run with a WA verdict
        $runDataWA = \OmegaUp\Test\Factories\Run::createRunToProblem(
            $problemDataWA,
            $identity
        );
        \OmegaUp\Test\Factories\Run::gradeRun($runDataWA, '0.0', 'WA');

        // problemDataAC will have two AC runs
        $runDataAC1 = \OmegaUp\Test\Factories\Run::createRunToProblem(
            $problemDataAC,
            $identity
        );
        \OmegaUp\Test\Factories\Run::gradeRun($runDataAC1);
        $runDataAC1_2 = \OmegaUp\Test\Factories\Run::createRunToProblem(
            $problemDataAC,
            $identity
        );
        \OmegaUp\Test\Factories\Run::gradeRun($runDataAC1_2);

        // problemDataAC2 will have three runs, one AC, one PE and one TLE
        $runDataAC2_1 = \OmegaUp\Test\Factories\Run::createRunToProblem(
            $problemDataAC2,
            $identity
        );
        \OmegaUp\Test\Factories\Run::gradeRun($runDataAC2_1, '0.05', 'PE');
        $runDataAC2_2 = \OmegaUp\Test\Factories\Run::createRunToProblem(
            $problemDataAC2,
            $identity
        );
        \OmegaUp\Test\Factories\Run::gradeRun($runDataAC2_2, '0.04', 'TLE');
        $runDataAC2_3 = \OmegaUp\Test\Factories\Run::createRunToProblem(
            $problemDataAC2,
            $identity
        );
        \OmegaUp\Test\Factories\Run::gradeRun($runDataAC2_3);

        // problemDataPE will have two runs, one with a PE verdict and  the other with a TLE verdict.
        $runDataPE = \OmegaUp\Test\Factories\Run::createRunToProblem(
            $problemDataPE,
            $identity
        );
        \OmegaUp\Test\Factories\Run::gradeRun($runDataPE, '0.10', 'PE');
        $runDataTLE = \OmegaUp\Test\Factories\Run::createRunToProblem(
            $problemDataPE,
            $identity
        );
        \OmegaUp\Test\Factories\Run::gradeRun($runDataTLE, '0.10', 'TLE');

        // Pass the user user_id (necessary for the search) and the username necessary for the UN-authentication.
        $response = \OmegaUp\Controllers\User::apiListUnsolvedProblems(new \OmegaUp\Request([
            'user_id' => $user->user_id,
            'username' => $identity->username,
        ]));

        /* -------- VALIDATE RESULTS -------*/

        // Expected to have only two problems as response although one same problem hasn't been accepted two times.
        $this->assertSame(
            count(
                $response['problems']
            ),
            2,
            'Expected to have only 2 problems as response.'
        );

        foreach ($response['problems'] as $responseProblem) {
            // The title should match one of the non accepted problems's titles.
            switch ($responseProblem['title']) {
                case $problemDataAC['problem']->title:
                case $problemDataAC2['problem']->title:
                    $this->fail('Expected to see a non ACCEPTED problem.');
                    break;

                case $problemDataPE['problem']->title:
                    $this->assertSame(
                        $responseProblem['title'],
                        $problemDataPE['problem']->title
                    );
                    break;

                case $problemDataWA['problem']->title:
                    $this->assertSame(
                        $responseProblem['title'],
                        $problemDataWA['problem']->title
                    );
                    break;

                default:
                    $this->fail(
                        'Expected to see only problems tried (but not solved) by the user.'
                    );
            }
        }
    }

    /**
     * Verifies that the solved_status filter returns the expected problem
     * sets, including the forfeited and own-problem exclusions shared with
     * the solved list, and that the attempted definition ranks a non-normal
     * AC submission as attempted rather than solved.
     */
    public function testSolvedStatusFilter() {
        ['user' => $user, 'identity' => $identity] = \OmegaUp\Test\Factories\User::createUser();

        $solvedProblemData = $this->createPromotedProblem($identity);
        $ownProblemData = $this->createPromotedProblem($identity, true);
        $forfeitedProblemData = $this->createPromotedProblem($identity);
        $attemptedProblemData = $this->createPromotedProblem($identity);
        $unattemptedProblemData = $this->createPromotedProblem($identity);

        $solvedRun = \OmegaUp\Test\Factories\Run::createRunToProblem(
            $solvedProblemData,
            $identity
        );
        \OmegaUp\Test\Factories\Run::gradeRun($solvedRun);

        $ownRun = \OmegaUp\Test\Factories\Run::createRunToProblem(
            $ownProblemData,
            $identity
        );
        \OmegaUp\Test\Factories\Run::gradeRun($ownRun);

        $forfeitedRun = \OmegaUp\Test\Factories\Run::createRunToProblem(
            $forfeitedProblemData,
            $identity
        );
        \OmegaUp\Test\Factories\Run::gradeRun($forfeitedRun);
        \OmegaUp\DAO\ProblemsForfeited::create(new \OmegaUp\DAO\VO\ProblemsForfeited([
            'user_id' => $user->user_id,
            'problem_id' => $forfeitedProblemData['problem']->problem_id,
        ]));

        $attemptedRun = \OmegaUp\Test\Factories\Run::createRunToProblem(
            $attemptedProblemData,
            $identity
        );
        \OmegaUp\Test\Factories\Run::gradeRun($attemptedRun, '0.0', 'WA');
        $attemptedRunTest = \OmegaUp\Test\Factories\Run::createRunToProblem(
            $attemptedProblemData,
            $identity
        );
        \OmegaUp\Test\Factories\Run::gradeRun($attemptedRunTest);
        $this->setSubmissionType(
            $attemptedRunTest['response']['guid'],
            'test'
        );

        $solvedAliases = $this->listAliasesForStatus('solved', $identity);
        $this->assertContains(
            $solvedProblemData['request']['problem_alias'],
            $solvedAliases
        );
        $this->assertNotContains(
            $ownProblemData['request']['problem_alias'],
            $solvedAliases
        );
        $this->assertNotContains(
            $forfeitedProblemData['request']['problem_alias'],
            $solvedAliases
        );
        $this->assertNotContains(
            $attemptedProblemData['request']['problem_alias'],
            $solvedAliases
        );
        $this->assertNotContains(
            $unattemptedProblemData['request']['problem_alias'],
            $solvedAliases
        );

        $attemptedAliases = $this->listAliasesForStatus('attempted', $identity);
        $this->assertContains(
            $attemptedProblemData['request']['problem_alias'],
            $attemptedAliases
        );
        $this->assertNotContains(
            $ownProblemData['request']['problem_alias'],
            $attemptedAliases
        );
        $this->assertNotContains(
            $forfeitedProblemData['request']['problem_alias'],
            $attemptedAliases
        );
        $this->assertNotContains(
            $solvedProblemData['request']['problem_alias'],
            $attemptedAliases
        );
        $this->assertNotContains(
            $unattemptedProblemData['request']['problem_alias'],
            $attemptedAliases
        );

        $unattemptedAliases = $this->listAliasesForStatus(
            'unsolved',
            $identity
        );
        $this->assertContains(
            $unattemptedProblemData['request']['problem_alias'],
            $unattemptedAliases
        );
        $this->assertNotContains(
            $solvedProblemData['request']['problem_alias'],
            $unattemptedAliases
        );
        $this->assertNotContains(
            $attemptedProblemData['request']['problem_alias'],
            $unattemptedAliases
        );

        $allAliases = $this->listAliasesForStatus('all', $identity);
        foreach (self::SOLVED_STATUS_VALUES as $status) {
            $statusAliases = $this->listAliasesForStatus($status, $identity);
            foreach ($statusAliases as $statusAlias) {
                $this->assertContains(
                    $statusAlias,
                    $allAliases,
                    "solved_status=$status returned an alias not in the full list"
                );
            }
        }

        $overlap = array_intersect(
            $solvedAliases,
            $attemptedAliases
        );
        $this->assertEmpty(
            $overlap,
            'solved and attempted sets must not overlap'
        );
    }

    /**
     * Verifies that a problem whose only AC submission has a non-normal type
     * is counted as attempted (not solved) by both apiList() with
     * solved_status=solved / attempted, matching the solved query's
     * type = 'normal' condition.
     */
    public function testAttemptedAndSolvedTypeConsistency() {
        ['identity' => $identity] = \OmegaUp\Test\Factories\User::createUser();
        $problemData = $this->createPromotedProblem($identity);

        $waRun = \OmegaUp\Test\Factories\Run::createRunToProblem(
            $problemData,
            $identity
        );
        \OmegaUp\Test\Factories\Run::gradeRun($waRun, '0.0', 'WA');

        $acRun = \OmegaUp\Test\Factories\Run::createRunToProblem(
            $problemData,
            $identity
        );
        \OmegaUp\Test\Factories\Run::gradeRun($acRun);
        $this->setSubmissionType(
            $acRun['response']['guid'],
            'test'
        );

        $solvedAliases = $this->listAliasesForStatus('solved', $identity);
        $this->assertNotContains(
            $problemData['request']['problem_alias'],
            $solvedAliases
        );

        $attemptedAliases = $this->listAliasesForStatus(
            'attempted',
            $identity
        );
        $this->assertContains(
            $problemData['request']['problem_alias'],
            $attemptedAliases
        );
    }

    /**
     * Test problem list from url, getting all the parameters
     */
    public function testProblemListPagerFromUrl() {
        // Create a user and some problems with submissions for the tests.
        ['identity' => $identity] = \OmegaUp\Test\Factories\User::createUser();

        $login = self::login($identity);
        $pageSize = 2;
        // Call apiList to define the number of problems and pages
        $apiListResponse = \OmegaUp\Controllers\Problem::apiList(new \OmegaUp\Request([
            'auth_token' => $login->auth_token,
            'rowcount' => 1000,
        ]));
        $total = $apiListResponse['total'];
        $pages = intval(($total + $pageSize - 1) / $pageSize);

        // Fetching every page to get all the problems, starting on page 1
        $problems = [];
        $requestParams = [];
        for ($i = 1; $i <= $pages; $i++) {
            $response = \OmegaUp\Controllers\Problem::getProblemListForTypeScript(
                new \OmegaUp\Request([
                    'auth_token' => $login->auth_token,
                    'rowcount' => 1000,
                    'page' => $i,
                ] + $requestParams)
            )['templateProperties']['payload'];
            foreach ($response['problems'] as $problem) {
                $this->assertArrayHasKey(
                    'problem_id',
                    $problem,
                    'Array should contain problem_id'
                );
                $problems[] = $problem['alias'];
            }
            $nextPage = end($response['pagerItems']);
            if ($nextPage['page'] === 0) {
                continue;
            }
            $nextPageURL = $nextPage['url'];
            $nextPageURLQuery = parse_url($nextPageURL);
            // Getting all the parameters gotten by the url, even if some of them are empty
            if (isset($nextPageURLQuery['query'])) {
                parse_str($nextPageURLQuery['query'], $params);
                foreach ($params as $param => $value) {
                    $requestParams[$param] = $value;
                }
            }
        }
        // Asserting the number of non-repeated problems is the same than the total
        $this->assertSame(
            count(
                array_unique(
                    $problems
                )
            ),
            count(
                $apiListResponse['results']
            )
        );
    }

    /**
     * Gets the list of quality problems
     */
    public function testQualityProblemList() {
        $n = 3;
        $problemData = [];
        foreach (range(0, $n - 1) as $i) {
            $problemData[$i] = \OmegaUp\Test\Factories\Problem::createProblem();
        }

        $problemData[] = \OmegaUp\Test\Factories\Problem::createProblem(
            new \OmegaUp\Test\Factories\ProblemParams([
                'problem_level' => 'problemLevelBasicKarel',
            ])
        );

        $reviewerLogin = self::login(
            \OmegaUp\Test\Factories\QualityNomination::$reviewers[0]
        );
        \OmegaUp\Controllers\QualityNomination::apiCreate(new \OmegaUp\Request([
            'auth_token' => $reviewerLogin->auth_token,
            'problem_alias' => $problemData[0]['request']['problem_alias'],
            'nomination' => 'quality_tag',
            'contents' => json_encode([
                'quality_seal' => true,
                'tag' => 'problemLevelBasicIntroductionToProgramming',
                'tags' => ['problemTagBitManipulation', 'problemTagRecursion'],
            ]),
        ]));
        \OmegaUp\Controllers\QualityNomination::apiCreate(new \OmegaUp\Request([
            'auth_token' => $reviewerLogin->auth_token,
            'problem_alias' => $problemData[1]['request']['problem_alias'],
            'nomination' => 'quality_tag',
            'contents' => json_encode([
                'quality_seal' => true,
                'tag' => 'problemLevelBasicIntroductionToProgramming',
                'tags' => ['problemTagMatrices', 'problemTagNumberTheory'],
            ]),
        ]));
        \OmegaUp\Controllers\QualityNomination::apiCreate(new \OmegaUp\Request([
            'auth_token' => $reviewerLogin->auth_token,
            'problem_alias' => $problemData[3]['request']['problem_alias'],
            'nomination' => 'quality_tag',
            'contents' => json_encode([
                'quality_seal' => true,
                'tag' => 'problemLevelBasicKarel',
                'tags' => ['problemTagMatrices', 'problemTagNumberTheory'],
            ]),
        ]));

        \OmegaUp\Test\Utils::runAggregateFeedback();

        ['identity' => $identity] = \OmegaUp\Test\Factories\User::createUser();
        $login = self::login($identity);
        $response = \OmegaUp\Controllers\Problem::apiList(
            new \OmegaUp\Request([
                'auth_token' => $login->auth_token,
                'only_quality_seal' => true,
            ])
        );

        $this->assertTrue($response['results'][0]['quality_seal']);
        $this->assertTrue($response['results'][1]['quality_seal']);
        $this->assertTrue($response['results'][2]['quality_seal']);

        $result = \OmegaUp\Controllers\Problem::getCollectionsDetailsByLevelForTypeScript(
            new \OmegaUp\Request([
                'auth_token' => $login->auth_token,
                'level' => 'problemLevelBasicIntroductionToProgramming',
            ])
        )['templateProperties']['payload']['problems'];

        foreach ($result as $problem) {
            $this->assertSame(
                $problem['tags'][0]['name'],
                'problemLevelBasicIntroductionToProgramming'
            );
        }

        $result = \OmegaUp\Controllers\Problem::getCollectionsDetailsByLevelForTypeScript(
            new \OmegaUp\Request([
                'auth_token' => $login->auth_token,
                'level' => 'problemLevelBasicKarel',
            ])
        )['templateProperties']['payload']['problems'];

        $this->assertSame(
            $result[0]['tags'][0]['name'],
            'problemLevelBasicKarel'
        );

        // Test count of problems
        $apiListResponse = \OmegaUp\Controllers\Problem::apiList(
            new \OmegaUp\Request([
                'auth_token' => $login->auth_token,
                'only_quality_seal' => true,
                'level' => 'problemLevelBasicIntroductionToProgramming'
            ])
        );

        $this->assertSame(2, $apiListResponse['total']);

        $apiListResponse = \OmegaUp\Controllers\Problem::apiList(
            new \OmegaUp\Request([
                'auth_token' => $login->auth_token,
                'only_quality_seal' => true,
                'level' => 'problemLevelBasicKarel'
            ])
        );

        $this->assertSame(1, $apiListResponse['total']);
    }

    public function testProblemListForUnder13User() {
        // Create three problems, but just the first two will have a quality seal
        $n = 3;
        $expectedProblemAliases = [];
        $tags = [
            ['problemTagBitManipulation', 'problemTagRecursion'],
            ['problemTagMatrices', 'problemTagNumberTheory'],
        ];

        $reviewerLogin = self::login(
            \OmegaUp\Test\Factories\QualityNomination::$reviewers[0]
        );

        foreach (range(0, $n - 1) as $i) {
            $problemNumber = $n - $i;
            $problemData = \OmegaUp\Test\Factories\Problem::createProblem(
                new \OmegaUp\Test\Factories\ProblemParams([
                    'alias' => "testproblem{$problemNumber}",
                    'title' => "Test problem {$problemNumber}",
                ])
            );

            if ($i < count($tags)) {
                $problemAlias = $problemData['request']['problem_alias'];

                \OmegaUp\Controllers\QualityNomination::apiCreate(new \OmegaUp\Request([
                    'auth_token' => $reviewerLogin->auth_token,
                    'problem_alias' => $problemAlias,
                    'nomination' => 'quality_tag',
                    'contents' => json_encode([
                        'quality_seal' => true,
                        'tag' => 'problemLevelBasicIntroductionToProgramming',
                        'tags' => $tags[$i],
                    ]),
                ]));

                $expectedProblemAliases[] = $problemAlias;
            }
        }

        \OmegaUp\Test\Utils::runAggregateFeedback();

        ['identity' => $identity] = \OmegaUp\Test\Factories\User::createUser(
            new \OmegaUp\Test\Factories\UserParams([
                'birthDate' => strtotime('-10 year', \OmegaUp\Time::get()),
            ])
        );
        $login = self::login($identity);

        $response = \OmegaUp\Controllers\Problem::getProblemListForTypeScript(
            new \OmegaUp\Request([
                'auth_token' => $login->auth_token,
                'only_quality_seal' => false, // Should be ignored for U13 users
            ])
        )['templateProperties']['payload'];

        $this->assertCount(
            count(
                $expectedProblemAliases
            ),
            $response['problems']
        );

        foreach ($expectedProblemAliases as $problemAlias) {
            $this->assertArrayContainsWithPredicate(
                $response['problems'],
                fn ($problem) => $problem['alias'] === $problemAlias
            );
        }
    }

    /**
     * A PHPUnit data provider for the test with search type values.
     *
     * @return array{0: string, 1: string, 2: int, 3: int[]}
     */
    public function problemListCollectionsProvider(): array {
        return [
            [
                'level',
                'all',
                4,
                [0,1,2,3],
            ],
            [
                'level',
                'onlyQualityProblems',
                2,
                [0,3],
            ],
            [
                'author',
                'all',
                4,
                [0,1,2,3],
            ],
            [
                'author',
                'onlyQualityProblems',
                2,
                [0,3],
            ],
        ];
    }

    /**
     * Gets the list of quality problems for collections
     * @param int[] $expectedProblemIds
     * @dataProvider problemListCollectionsProvider
     */
    public function testQualityProblemListForCollections(
        string $collectionType,
        string $filter,
        int $expectedTotal,
        array $expectedProblemIds
    ) {
        $n = 4;
        $problemData = [];
        foreach (range(0, $n - 1) as $i) {
            $problemData[$i] = \OmegaUp\Test\Factories\Problem::createProblem(
                new \OmegaUp\Test\Factories\ProblemParams([
                    'problem_level' => 'problemLevelBasicKarel',
                ])
            );
        }

        $reviewerLogin = self::login(
            \OmegaUp\Test\Factories\QualityNomination::$reviewers[0]
        );
        \OmegaUp\Controllers\QualityNomination::apiCreate(new \OmegaUp\Request([
            'auth_token' => $reviewerLogin->auth_token,
            'problem_alias' => $problemData[0]['request']['problem_alias'],
            'nomination' => 'quality_tag',
            'contents' => json_encode([
                'quality_seal' => true,
                'tag' => 'problemLevelBasicIntroductionToProgramming',
                'tags' => ['problemTagBitManipulation', 'problemTagRecursion'],
            ]),
        ]));
        \OmegaUp\Controllers\QualityNomination::apiCreate(new \OmegaUp\Request([
            'auth_token' => $reviewerLogin->auth_token,
            'problem_alias' => $problemData[3]['request']['problem_alias'],
            'nomination' => 'quality_tag',
            'contents' => json_encode([
                'quality_seal' => true,
                'tag' => 'problemLevelBasicKarel',
                'tags' => ['problemTagMatrices', 'problemTagNumberTheory'],
            ]),
        ]));

        \OmegaUp\Test\Utils::runAggregateFeedback();

        ['identity' => $identity] = \OmegaUp\Test\Factories\User::createUser();
        $login = self::login($identity);
        $params = new \OmegaUp\Request([
            'auth_token' => $login->auth_token,
            'level' => 'problemLevelBasicKarel',
            'quality' => $filter,
        ]);
        if ($collectionType === 'level') {
            $response = \OmegaUp\Controllers\Problem::getCollectionsDetailsByLevelForTypeScript(
                $params
            )['templateProperties']['payload']['problems'];
        } else {
            $response = \OmegaUp\Controllers\Problem::getCollectionsDetailsByAuthorForTypeScript(
                $params
            )['templateProperties']['payload']['problems'];
        }

        $this->assertCount($expectedTotal, $response);
        $expectedAliases = [];
        foreach ($expectedProblemIds as $problemId) {
            $expectedAliases[] = $problemData[$problemId]['request']['problem_alias'];
        }

        foreach ($expectedAliases as $problemAlias) {
            $this->assertArrayContainsWithPredicate(
                $response,
                fn ($problem) => $problem['alias'] == $problemAlias
            );
        }
    }

    /**
     * A PHPUnit data provider for the test with search type values.
     *
     * @return array{0: string, 1: string, 2: list<string>}
     */
    public function problemListWithSearchTypeProvider(): array {
        return [
            [
                'Caminos',
                'all',
                [
                    'Caminos-en-rejilla',
                    'Caminos-',
                    'Caminos-de-Bacho',
                    'Caminos-de-Fer-I',
                    'Caminos-cortos',
                    'Los-caminos-de-Al',
                    'Caminos-N-buenos',
                    'Los-Caminos-de-la-Vida',
                    'CaminosAB',
                    'S1-2020-Senior-CCC',
                    'Caminos',
                ],
            ],
            ['Caminos','alias',['Caminos']],
            ['Caminos','title',['Caminos-']],
            ['Caminos','problem_id',['Caminos']],
            ['CaminosAB','all',['CaminosAB']],
            ['CaminosAB','alias',['CaminosAB']],
            ['CaminosAB','title',['CaminosAB']],
            ['CaminosAB','problem_id',['CaminosAB']],
            ['Bacho','all',['Caminos-de-Bacho']],
            ['Bacho','alias',[]],
            ['Bacho','title',[]],
            ['Bacho','problem_id',[]],
        ];
    }

    /**
     * Gets the list of problems when a search type is given
     *
     * @param list<string> $expectedAliases
     *
     * @dataProvider problemListWithSearchTypeProvider
     */
    public function testProblemListSearchByType(
        string $query,
        string $searchType,
        array $expectedAliases
    ) {
        [
            'identity' => $admin
        ] = \OmegaUp\Test\Factories\User::createAdminUser(
            new \OmegaUp\Test\Factories\UserParams()
        );
        foreach ($this->problemsMapping as $problem) {
            \OmegaUp\Test\Factories\Problem::createProblem(
                new \OmegaUp\Test\Factories\ProblemParams($problem)
            );
        }

        $login = self::login($admin);
        // Make indexed search data visible to FULLTEXT queries.
        \OmegaUp\Test\Utils::commit();

        $params = [
            'auth_token' => $login->auth_token,
            'query' => $query,
            'search_type' => $searchType,
        ];

        $problem = null;
        if (in_array($searchType, ['all', 'problem_id'])) {
            $problem = \OmegaUp\DAO\Problems::getByAlias($query);
            if ($searchType === 'problem_id') {
                if (is_null($problem)) {
                    return;
                }
                $params['query'] = $problem->problem_id;
            }
        }

        $response = \OmegaUp\Controllers\Problem::apiListForTypeahead(
            new \OmegaUp\Request($params)
        );
        $this->assertCount(count($response['results']), $expectedAliases);

        foreach ($expectedAliases as $problemAlias) {
            $this->assertArrayContainsWithPredicate(
                $response['results'],
                fn ($problem) => $problem['key'] == $problemAlias
            );
        }

        if ($searchType === 'all' && !is_null($problem)) {
            $response = \OmegaUp\Controllers\Problem::apiListForTypeahead(
                new \OmegaUp\Request([
                    'auth_token' => $login->auth_token,
                    'query' => $problem->problem_id,
                    'search_type' => $searchType,
                ])
            );
            $this->assertCount(1, $response['results']);
            $this->assertSame($response['results'][0]['key'], $query);
        }
    }

    public function testProblemListSearchByBestMatch() {
        [
            'identity' => $admin
        ] = \OmegaUp\Test\Factories\User::createAdminUser(
            new \OmegaUp\Test\Factories\UserParams()
        );
        foreach ($this->problemsMapping as $problem) {
            \OmegaUp\Test\Factories\Problem::createProblem(
                new \OmegaUp\Test\Factories\ProblemParams($problem)
            );
        }

        $login = self::login($admin);
        // Make indexed search data visible to FULLTEXT queries.
        \OmegaUp\Test\Utils::commit();

        $response = \OmegaUp\Controllers\Problem::apiListForTypeahead(
            new \OmegaUp\Request([
                'auth_token' => $login->auth_token,
                'query' => 'Caminos',
                'search_type' => 'all',
            ])
        );
        $this->assertCount(11, $response['results']);

        $expectedSortedAliases = [
            'Caminos',
            'Caminos-',
            'Caminos-en-rejilla',
            'Caminos-de-Bacho',
            'Caminos-de-Fer-I',
            'Caminos-cortos',
            'Los-caminos-de-Al',
            'Caminos-N-buenos',
            'Los-Caminos-de-la-Vida',
            'CaminosAB',
            'S1-2020-Senior-CCC',
        ];
        $sortedAliases = array_map(
            fn ($problem) => $problem['key'],
            $response['results']
        );
        $this->assertSame(
            ['Caminos', 'Caminos-'],
            array_slice($sortedAliases, 0, 2)
        );
        sort($sortedAliases);
        sort($expectedSortedAliases);
        $this->assertSame($expectedSortedAliases, $sortedAliases);
    }

    public function testProblemListSearchWithNoSearchType() {
        [
            'identity' => $admin
        ] = \OmegaUp\Test\Factories\User::createAdminUser(
            new \OmegaUp\Test\Factories\UserParams()
        );
        foreach ($this->problemsMapping as $problem) {
            \OmegaUp\Test\Factories\Problem::createProblem(
                new \OmegaUp\Test\Factories\ProblemParams($problem)
            );
        }

        $login = self::login($admin);

        try {
            \OmegaUp\Controllers\Problem::apiListForTypeahead(
                new \OmegaUp\Request([
                    'auth_token' => $login->auth_token,
                    'query' => 'Caminos',
                ])
            );
            $this->fail('Should have failed');
        } catch (\OmegaUp\Exceptions\InvalidParameterException $e) {
            $this->assertSame('parameterEmpty', $e->getMessage());
        }
    }

    public function testProblemListSearchWithNoKeyword() {
        [
            'identity' => $admin
        ] = \OmegaUp\Test\Factories\User::createAdminUser(
            new \OmegaUp\Test\Factories\UserParams()
        );
        foreach ($this->problemsMapping as $problem) {
            \OmegaUp\Test\Factories\Problem::createProblem(
                new \OmegaUp\Test\Factories\ProblemParams($problem)
            );
        }

        $login = self::login($admin);

        try {
            \OmegaUp\Controllers\Problem::apiListForTypeahead(
                new \OmegaUp\Request([
                    'auth_token' => $login->auth_token,
                    'search_type' => 'all',
                ])
            );
            $this->fail('Should have failed');
        } catch (\OmegaUp\Exceptions\InvalidParameterException $e) {
            $this->assertSame('parameterEmpty', $e->getMessage());
        }
    }

    public function testProblemListSearchWithWrongSearchType() {
        [
            'identity' => $admin
        ] = \OmegaUp\Test\Factories\User::createAdminUser(
            new \OmegaUp\Test\Factories\UserParams()
        );
        foreach ($this->problemsMapping as $problem) {
            \OmegaUp\Test\Factories\Problem::createProblem(
                new \OmegaUp\Test\Factories\ProblemParams($problem)
            );
        }

        $login = self::login($admin);

        try {
            \OmegaUp\Controllers\Problem::apiListForTypeahead(
                new \OmegaUp\Request([
                    'auth_token' => $login->auth_token,
                    'query' => 'Caminos',
                    'search_type' => 'invalid',
                ])
            );
            $this->fail('Should have failed');
        } catch (\OmegaUp\Exceptions\InvalidParameterException $e) {
            $this->assertSame('parameterNotInExpectedSet', $e->getMessage());
        }
    }

    /**
     * Regression test for #10160: authors that are not present in
     * `User_Rank` (e.g. admins, users who only create problems, private
     * users) must still filter the problem list correctly when used as
     * the `author` parameter. The previous implementation queried
     * `User_Rank` and silently dropped the filter when no rows matched.
     */
    public function testAuthorFilterWorksForUsersAbsentFromUserRank() {
        // Author that has never solved a problem, so they will be
        // missing from the denormalized `User_Rank` table.
        ['identity' => $author] = \OmegaUp\Test\Factories\User::createUser(
            new \OmegaUp\Test\Factories\UserParams(
                ['username' => 'author_without_solutions']
            )
        );
        // A second author with a promoted problem of their own so the
        // test detects a silently dropped `author` filter: if the filter
        // is dropped, both problems leak into the results.
        ['identity' => $otherAuthor] = \OmegaUp\Test\Factories\User::createUser();
        $otherProblem = \OmegaUp\Test\Factories\Problem::createProblem(
            new \OmegaUp\Test\Factories\ProblemParams([
                'visibility' => 'promoted',
                'author' => $otherAuthor,
            ])
        );

        $ownProblem = \OmegaUp\Test\Factories\Problem::createProblem(
            new \OmegaUp\Test\Factories\ProblemParams([
                'visibility' => 'promoted',
                'author' => $author,
            ])
        );

        $response = \OmegaUp\Controllers\Problem::apiList(
            new \OmegaUp\Request([
                'author' => 'author_without_solutions',
            ])
        );
        $aliases = array_column($response['results'], 'alias');
        $this->assertContains(
            $ownProblem['request']['problem_alias'],
            $aliases
        );
        $this->assertNotContains(
            $otherProblem['request']['problem_alias'],
            $aliases
        );
    }

    /**
     * Regression test for #10160: when the `author` parameter refers to
     * a username that does not exist in the platform, the problem list
     * must be empty rather than silently returning every visible
     * problem. The previous implementation queried `User_Rank` and the
     * empty result caused the WHERE clause to be omitted entirely.
     */
    public function testAuthorFilterWithNonexistentUsernameReturnsEmpty() {
        // Seed at least one visible problem so we can tell the filter
        // is actually being applied rather than the platform having
        // no problems at all.
        \OmegaUp\Test\Factories\Problem::createProblem(
            new \OmegaUp\Test\Factories\ProblemParams([
                'visibility' => 'promoted',
            ])
        );

        $response = \OmegaUp\Controllers\Problem::apiList(
            new \OmegaUp\Request([
                'author' => 'definitely_does_not_exist',
            ])
        );
        $this->assertEmpty($response['results']);
    }

    /**
     * Regression test for #10718: when no `language` parameter is provided,
     * `Problem::getProblemListForTypeScript` must return `'language' => 'all'`
     * so the frontend language filter defaults to "All", while keeping
     * pagination working across pages.
     */
    public function testProblemListDefaultLanguagePayloadAndPagination(): void {
        $expectedAliases = [];
        for ($i = 0; $i < 3; $i++) {
            $problemData = \OmegaUp\Test\Factories\Problem::createProblem();
            $expectedAliases[] = $problemData['request']['problem_alias'];
        }

        $page1Response = \OmegaUp\Controllers\Problem::getProblemListForTypeScript(
            new \OmegaUp\Request([
                'rowcount' => 2,
            ])
        )['templateProperties']['payload'];

        $this->assertSame('all', $page1Response['language']);
        $this->assertContains('all', $page1Response['languages']);
        $this->assertCount(2, $page1Response['problems']);

        $nextPage = end($page1Response['pagerItems']);
        $this->assertNotFalse($nextPage);
        $this->assertArrayHasKey('url', $nextPage);
        $queryString = parse_url($nextPage['url'], PHP_URL_QUERY);
        $this->assertIsString($queryString);
        parse_str($queryString, $nextParams);
        $this->assertSame('', $nextParams['language']);

        $page2Response = \OmegaUp\Controllers\Problem::getProblemListForTypeScript(
            new \OmegaUp\Request(['rowcount' => 2] + $nextParams)
        )['templateProperties']['payload'];

        $this->assertSame('all', $page2Response['language']);
        $this->assertCount(1, $page2Response['problems']);

        $fetchedAliases = array_merge(
            array_column($page1Response['problems'], 'alias'),
            array_column($page2Response['problems'], 'alias')
        );
        sort($expectedAliases);
        sort($fetchedAliases);
        $this->assertSame($expectedAliases, $fetchedAliases);
    }

    /**
     * Regression test for #10718: explicitly selected languages (`'en'`, `'es'`,
     * `'pt'`, `'all'`) must preserve the selected language in the template
     * payload, filter results accurately, and keep pagination parameters intact.
     */
    public function testProblemListExplicitLanguageFilterAndPagination(): void {
        $problems = [];
        for ($i = 0; $i < 3; $i++) {
            $problems[] = \OmegaUp\Test\Factories\Problem::createProblem(
                new \OmegaUp\Test\Factories\ProblemParams([
                    'zipName' => OMEGAUP_TEST_RESOURCES_ROOT . 'triangulos.zip',
                ])
            );
        }

        // triangulos.zip provides 'es' only; add 'en' to two problems and
        // 'pt' to one of them so each language filter yields a distinct set.
        $enAliases = [];
        for ($i = 0; $i < 2; $i++) {
            $login = self::login($problems[$i]['author']);
            \OmegaUp\Controllers\Problem::apiUpdateStatement(
                new \OmegaUp\Request([
                    'auth_token' => $login->auth_token,
                    'problem_alias' => $problems[$i]['request']['problem_alias'],
                    'message' => 'Add English statement',
                    'statement' => 'English statement',
                    'lang' => 'en',
                ])
            );
            $enAliases[] = $problems[$i]['request']['problem_alias'];
        }

        $ptLogin = self::login($problems[0]['author']);
        \OmegaUp\Controllers\Problem::apiUpdateStatement(
            new \OmegaUp\Request([
                'auth_token' => $ptLogin->auth_token,
                'problem_alias' => $problems[0]['request']['problem_alias'],
                'message' => 'Add Portuguese statement',
                'statement' => 'Portuguese statement',
                'lang' => 'pt',
            ])
        );

        // Verify explicit 'en' filter across two pages of size 1.
        $page1Response = \OmegaUp\Controllers\Problem::getProblemListForTypeScript(
            new \OmegaUp\Request([
                'language' => 'en',
                'rowcount' => 1,
            ])
        )['templateProperties']['payload'];

        $this->assertSame('en', $page1Response['language']);
        $this->assertCount(1, $page1Response['problems']);

        $nextPage = end($page1Response['pagerItems']);
        $this->assertNotFalse($nextPage);
        $this->assertArrayHasKey('url', $nextPage);
        $queryString = parse_url($nextPage['url'], PHP_URL_QUERY);
        $this->assertIsString($queryString);
        parse_str($queryString, $nextParams);
        $this->assertSame('en', $nextParams['language']);

        $page2Response = \OmegaUp\Controllers\Problem::getProblemListForTypeScript(
            new \OmegaUp\Request(['rowcount' => 1] + $nextParams)
        )['templateProperties']['payload'];

        $this->assertSame('en', $page2Response['language']);
        $this->assertCount(1, $page2Response['problems']);

        $fetchedEnAliases = [
            $page1Response['problems'][0]['alias'],
            $page2Response['problems'][0]['alias'],
        ];
        sort($enAliases);
        sort($fetchedEnAliases);
        $this->assertSame($enAliases, $fetchedEnAliases);

        // Verify explicit 'pt', 'es', and 'all' values are preserved accurately.
        $ptResponse = \OmegaUp\Controllers\Problem::getProblemListForTypeScript(
            new \OmegaUp\Request(['language' => 'pt'])
        )['templateProperties']['payload'];
        $this->assertSame('pt', $ptResponse['language']);
        $this->assertSame(
            [$problems[0]['request']['problem_alias']],
            array_column($ptResponse['problems'], 'alias')
        );

        $esResponse = \OmegaUp\Controllers\Problem::getProblemListForTypeScript(
            new \OmegaUp\Request(['language' => 'es'])
        )['templateProperties']['payload'];
        $this->assertSame('es', $esResponse['language']);
        $this->assertCount(3, $esResponse['problems']);

        $allResponse = \OmegaUp\Controllers\Problem::getProblemListForTypeScript(
            new \OmegaUp\Request(['language' => 'all'])
        )['templateProperties']['payload'];
        $this->assertSame('all', $allResponse['language']);
        $this->assertCount(3, $allResponse['problems']);
    }

    public function testPracticeNavigationUsesOnlyCurrentFilteredPage(): void {
        ['identity' => $identity] = \OmegaUp\Test\Factories\User::createUser();
        $solved = [];
        for ($i = 0; $i < 4; $i++) {
            $problem = $this->createPromotedProblem($identity);
            $run = \OmegaUp\Test\Factories\Run::createRunToProblem(
                $problem,
                $identity
            );
            if ($i === 2) {
                // This problem falls between the two page-one results by ID.
                \OmegaUp\Test\Factories\Run::gradeRun($run, '0.0', 'WA');
                continue;
            }
            \OmegaUp\Test\Factories\Run::gradeRun($run);
            $solved[] = $problem['request']['problem_alias'];
        }

        $login = self::login($identity);
        $params = [
            'auth_token' => $login->auth_token,
            'solved_status' => 'solved',
            'order_by' => 'problem_id',
            'sort_order' => 'desc',
            'rowcount' => 2,
        ];
        $first = \OmegaUp\Controllers\Problem::getProblemListForTypeScript(
            new \OmegaUp\Request($params)
        )['templateProperties']['payload'];
        $second = \OmegaUp\Controllers\Problem::getProblemListForTypeScript(
            new \OmegaUp\Request(['page' => 2] + $params)
        )['templateProperties']['payload'];

        $this->assertSame(
            [$solved[2], $solved[1]],
            array_column($first['problems'], 'alias')
        );
        $this->assertSame(
            [$solved[0]],
            array_column($second['problems'], 'alias')
        );
    }
}
