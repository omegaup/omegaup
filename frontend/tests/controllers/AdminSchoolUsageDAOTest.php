<?php

/** Tests for the administrative school detail and usage DAO. */
class AdminSchoolUsageDAOTest extends \OmegaUp\Test\ControllerTestCase {
    private const EMPTY_USAGE = [
        'identities_schools' => 0,
        'courses' => 0,
        'user_rank' => 0,
        'submissions' => 0,
        'coder_of_the_month' => 0,
        'school_of_the_month' => 0,
        'schools_problems_solved_per_month' => 0,
    ];

    private static function createSchool(
        string $name,
        ?string $countryId = null,
        ?string $stateId = null
    ): int {
        $school = new \OmegaUp\DAO\VO\Schools([
            'name' => $name,
            'country_id' => $countryId,
            'state_id' => $stateId,
        ]);
        \OmegaUp\DAO\Schools::create($school);
        return intval($school->school_id);
    }

    public function testMissingSchoolReturnsNull(): void {
        $this->assertNull(\OmegaUp\DAO\Schools::getForAdminReview(0));
    }

    public function testSchoolWithoutReferencesIncludesLocationAndZeroCounts(): void {
        $name = \OmegaUp\Test\Utils::createRandomString();
        $schoolId = self::createSchool($name, 'MX', 'JAL');

        $this->assertSame([
            'school_id' => $schoolId,
            'name' => $name,
            'country_id' => 'MX',
            'country_name' => 'Mexico',
            'state_id' => 'JAL',
            'state_name' => 'Jalisco',
            'usage' => self::EMPTY_USAGE,
        ], \OmegaUp\DAO\Schools::getForAdminReview($schoolId));
    }

    public function testSchoolWithoutLocationKeepsNullableFields(): void {
        $name = \OmegaUp\Test\Utils::createRandomString();
        $schoolId = self::createSchool($name);

        $this->assertSame([
            'school_id' => $schoolId,
            'name' => $name,
            'country_id' => null,
            'country_name' => null,
            'state_id' => null,
            'state_name' => null,
            'usage' => self::EMPTY_USAGE,
        ], \OmegaUp\DAO\Schools::getForAdminReview($schoolId));
    }

    public function testCountryWithoutStateKeepsNullableState(): void {
        $name = \OmegaUp\Test\Utils::createRandomString();
        $schoolId = self::createSchool($name, 'MX');

        $this->assertSame([
            'school_id' => $schoolId,
            'name' => $name,
            'country_id' => 'MX',
            'country_name' => 'Mexico',
            'state_id' => null,
            'state_name' => null,
            'usage' => self::EMPTY_USAGE,
        ], \OmegaUp\DAO\Schools::getForAdminReview($schoolId));
    }

    public function testCountsDirectReferencesWithoutMultiplyingOrMixingSchools(): void {
        $schoolA = self::createSchool(
            \OmegaUp\Test\Utils::createRandomString()
        );
        $schoolB = self::createSchool(
            \OmegaUp\Test\Utils::createRandomString()
        );
        $users = [];
        for ($i = 0; $i < 3; $i++) {
            $users[] = \OmegaUp\Test\Factories\User::createUser();
        }

        $alias = \OmegaUp\Test\Utils::createRandomString();
        $problem = new \OmegaUp\DAO\VO\Problems([
            'acl_id' => \OmegaUp\DAO\ACLs::create(new \OmegaUp\DAO\VO\ACLs([
                'owner_id' => $users[0]['user']->user_id,
            ])),
            'alias' => $alias,
            'title' => 'School usage test',
            'commit' => sha1($alias),
            'current_version' => sha1($alias . 'version'),
            'creation_date' => new \OmegaUp\Timestamp(\OmegaUp\Time::get()),
        ]);
        \OmegaUp\DAO\Problems::create($problem);

        foreach ([$schoolA, $schoolA, $schoolB] as $i => $schoolId) {
            ['user' => $user, 'identity' => $identity] = $users[$i];
            \OmegaUp\DAO\IdentitiesSchools::create(
                new \OmegaUp\DAO\VO\IdentitiesSchools([
                    'identity_id' => $identity->identity_id,
                    'school_id' => $schoolId,
                ])
            );
            \OmegaUp\DAO\UserRank::replace(new \OmegaUp\DAO\VO\UserRank([
                'user_id' => $user->user_id,
                'username' => $identity->username,
                'school_id' => $schoolId,
            ]));

            $courseData = \OmegaUp\Test\Factories\Course::createCourse(
                $identity,
                self::login($identity)
            );
            $course = \OmegaUp\DAO\Courses::getByAlias(
                $courseData['course_alias']
            );
            $this->assertNotNull($course);
            $course->school_id = $schoolId;
            \OmegaUp\DAO\Courses::update($course);

            \OmegaUp\DAO\Submissions::create(new \OmegaUp\DAO\VO\Submissions([
                'identity_id' => $identity->identity_id,
                'problem_id' => $problem->problem_id,
                'guid' => \OmegaUp\Test\Utils::createRandomString(),
                'language' => 'py3',
                'status' => 'ready',
                'verdict' => 'PA',
                'school_id' => $schoolId,
            ]));
            \OmegaUp\DAO\CoderOfTheMonth::create(
                new \OmegaUp\DAO\VO\CoderOfTheMonth([
                    'user_id' => $user->user_id,
                    'ranking' => $i + 1,
                    'school_id' => $schoolId,
                ])
            );
            \OmegaUp\DAO\SchoolOfTheMonth::create(
                new \OmegaUp\DAO\VO\SchoolOfTheMonth([
                    'school_id' => $schoolId,
                    'ranking' => $i + 1,
                ])
            );
            \OmegaUp\DAO\Base\SchoolsProblemsSolvedPerMonth::create(
                new \OmegaUp\DAO\VO\SchoolsProblemsSolvedPerMonth([
                    'school_id' => $schoolId,
                    'time' => sprintf('2025-%02d-01', $i + 1),
                    'problems_solved' => $i + 1,
                ])
            );
        }

        $detailA = \OmegaUp\DAO\Schools::getForAdminReview($schoolA);
        $detailB = \OmegaUp\DAO\Schools::getForAdminReview($schoolB);
        $this->assertNotNull($detailA);
        $this->assertNotNull($detailB);
        $this->assertSame([
            'identities_schools' => 2,
            'courses' => 2,
            'user_rank' => 2,
            'submissions' => 2,
            'coder_of_the_month' => 2,
            'school_of_the_month' => 2,
            'schools_problems_solved_per_month' => 2,
        ], $detailA['usage']);
        $this->assertSame([
            'identities_schools' => 1,
            'courses' => 1,
            'user_rank' => 1,
            'submissions' => 1,
            'coder_of_the_month' => 1,
            'school_of_the_month' => 1,
            'schools_problems_solved_per_month' => 1,
        ], $detailB['usage']);
    }
}
