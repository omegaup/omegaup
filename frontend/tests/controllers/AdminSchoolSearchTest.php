<?php

/** Tests for the administrative school review search endpoint. */
class AdminSchoolSearchTest extends \OmegaUp\Test\ControllerTestCase {
    private static function request(
        \OmegaUp\DAO\VO\Identities $identity,
        array $params = []
    ): \OmegaUp\Request {
        $login = self::login($identity);
        return new \OmegaUp\Request(
            ['auth_token' => $login->auth_token] + $params
        );
    }

    private static function createSchool(
        string $name,
        ?string $stateId = null
    ): int {
        $school = new \OmegaUp\DAO\VO\Schools([
            'name' => $name,
            'country_id' => is_null($stateId) ? null : 'MX',
            'state_id' => $stateId,
        ]);
        \OmegaUp\DAO\Schools::create($school);
        return intval($school->school_id);
    }

    public function testRegularUserCannotSearchSchools() {
        ['identity' => $identity] =
            \OmegaUp\Test\Factories\User::createUser();

        $this->expectException(
            \OmegaUp\Exceptions\ForbiddenAccessException::class
        );

        \OmegaUp\Controllers\Admin::apiSearchSchoolsForReview(
            self::request($identity, ['query' => 'Academy'])
        );
    }

    public function testAnonymousUserCannotSearchSchools() {
        $this->expectException(
            \OmegaUp\Exceptions\UnauthorizedException::class
        );

        \OmegaUp\Controllers\Admin::apiSearchSchoolsForReview(
            new \OmegaUp\Request(['query' => 'Academy'])
        );
    }

    public function testAdminAndSupportCanSearchByName() {
        $fragment = \OmegaUp\Test\Utils::createRandomString();
        $name = "School {$fragment}";

        $jal = self::createSchool($name, 'JAL');
        $que = self::createSchool($name, 'QUE');

        ['identity' => $admin] =
            \OmegaUp\Test\Factories\User::createAdminUser();
        ['identity' => $support] =
            \OmegaUp\Test\Factories\User::createSupportUser();

        foreach ([$admin, $support] as $identity) {
            $response =
                \OmegaUp\Controllers\Admin::apiSearchSchoolsForReview(
                    self::request($identity, ['query' => $fragment])
                );

            $this->assertSame(
                [$jal, $que],
                array_column($response['schools'], 'school_id')
            );
            $this->assertSame(
                ['JAL', 'QUE'],
                array_column($response['schools'], 'state_id')
            );
            $this->assertSame(
                ['MX', 'MX'],
                array_column($response['schools'], 'country_id')
            );
            $this->assertSame(
                ['Jalisco', 'Querétaro'],
                array_column($response['schools'], 'state_name')
            );
        }
    }

    public function testAdminCanSearchBySchoolId() {
        $name = \OmegaUp\Test\Utils::createRandomString();
        $schoolId = self::createSchool($name);

        ['identity' => $admin] =
            \OmegaUp\Test\Factories\User::createAdminUser();

        $response =
            \OmegaUp\Controllers\Admin::apiSearchSchoolsForReview(
                self::request($admin, ['query' => strval($schoolId)])
            );

        $this->assertSame(
            $schoolId,
            $response['schools'][0]['school_id']
        );
    }

    public function testDefaultLimitAndExplicitPagination() {
        $prefix = \OmegaUp\Test\Utils::createRandomString();
        $expected = [];

        for ($i = 0; $i < 21; $i++) {
            $expected[] = self::createSchool(
                $prefix . sprintf('%02d', $i)
            );
        }

        ['identity' => $admin] =
            \OmegaUp\Test\Factories\User::createAdminUser();

        $response =
            \OmegaUp\Controllers\Admin::apiSearchSchoolsForReview(
                self::request($admin, ['query' => $prefix])
            );

        $this->assertSame(
            array_slice($expected, 0, 20),
            array_column($response['schools'], 'school_id')
        );

        $response =
            \OmegaUp\Controllers\Admin::apiSearchSchoolsForReview(
                self::request($admin, [
                    'query' => $prefix,
                    'offset' => 19,
                    'limit' => 2,
                ])
            );

        $this->assertSame(
            array_slice($expected, 19, 2),
            array_column($response['schools'], 'school_id')
        );
    }

    public function testEmptyQueriesReturnNoResults() {
        ['identity' => $admin] =
            \OmegaUp\Test\Factories\User::createAdminUser();

        foreach (['', '   '] as $query) {
            $response =
                \OmegaUp\Controllers\Admin::apiSearchSchoolsForReview(
                    self::request($admin, ['query' => $query])
                );

            $this->assertSame([], $response['schools']);
        }
    }

    public function testMissingQueryIsRejected() {
        ['identity' => $admin] =
            \OmegaUp\Test\Factories\User::createAdminUser();

        $this->expectException(
            \OmegaUp\Exceptions\InvalidParameterException::class
        );

        \OmegaUp\Controllers\Admin::apiSearchSchoolsForReview(
            self::request($admin)
        );
    }

    public function testInvalidPaginationIsRejected() {
        ['identity' => $admin] =
            \OmegaUp\Test\Factories\User::createAdminUser();

        foreach (
            [
            ['offset' => -1],
            ['limit' => 0],
            ['limit' => 101],
            ] as $params
        ) {
            try {
                \OmegaUp\Controllers\Admin::apiSearchSchoolsForReview(
                    self::request(
                        $admin,
                        ['query' => 'School'] + $params
                    )
                );
                $this->fail('Invalid pagination was accepted');
            } catch (
                \OmegaUp\Exceptions\InvalidParameterException $e
            ) {
                $this->assertNotEmpty($e->getMessage());
            }
        }
    }
}
