<?php

/** Tests for administrative school search in the Schools DAO. */
class AdminSchoolSearchDAOTest extends \OmegaUp\Test\ControllerTestCase {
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

    public function testSearchesNameSubstringAndKeepsDistinctLocations() {
        $fragment = \OmegaUp\Test\Utils::createRandomString();
        $name = "North {$fragment} Academy";
        $jal = self::createSchool($name, 'JAL');
        $que = self::createSchool($name, 'QUE');
        self::createSchool(
            'Unrelated ' . \OmegaUp\Test\Utils::createRandomString()
        );

        $rows = \OmegaUp\DAO\Schools::searchForAdminReview(
            $fragment,
            0,
            10
        );

        $this->assertSame([$jal, $que], array_column($rows, 'school_id'));
        $this->assertSame(['JAL', 'QUE'], array_column($rows, 'state_id'));
        $this->assertSame(
            ['Jalisco', 'Querétaro'],
            array_column($rows, 'state_name')
        );
        $this->assertSame(['MX', 'MX'], array_column($rows, 'country_id'));
        $this->assertSame(
            ['Mexico', 'Mexico'],
            array_column($rows, 'country_name')
        );
    }

    public function testExactIdPrecedesAlphabeticallyEarlierNameWithoutDuplicates() {
        $id = self::createSchool(
            'Initial ' . \OmegaUp\Test\Utils::createRandomString()
        );
        $school = \OmegaUp\DAO\Schools::getByPK($id);
        $this->assertNotNull($school);
        $school->name = strval($id);
        \OmegaUp\DAO\Schools::update($school);
        $earlier = self::createSchool('0' . $id);

        $rows = \OmegaUp\DAO\Schools::searchForAdminReview(
            strval($id),
            0,
            1000
        );
        $ids = array_column($rows, 'school_id');

        $this->assertSame($id, $ids[0]);
        $this->assertContains($earlier, $ids);
        $this->assertSame(1, count(array_filter(
            $ids,
            fn (int $schoolId): bool => $schoolId === $id
        )));
        $this->assertSame(
            $rows,
            \OmegaUp\DAO\Schools::searchForAdminReview(strval($id), 0, 1000)
        );
    }

    public function testLikeMetacharactersAreSearchedLiterally() {
        foreach (['%', '_', '!'] as $character) {
            $prefix = \OmegaUp\Test\Utils::createRandomString();
            $expected = self::createSchool("{$prefix}{$character}tail");
            self::createSchool("{$prefix}Xtail");

            $rows = \OmegaUp\DAO\Schools::searchForAdminReview(
                $prefix . $character,
                0,
                10
            );

            $this->assertSame(
                [$expected],
                array_column($rows, 'school_id'),
                "The {$character} character must be literal"
            );
        }
    }

    public function testLimitAndOffsetReturnConsecutiveStablePages() {
        $prefix = \OmegaUp\Test\Utils::createRandomString();
        $expected = [];
        for ($i = 0; $i < 5; $i++) {
            $expected[] = self::createSchool($prefix . sprintf('%02d', $i));
        }

        $actual = [];
        foreach ([0, 2, 4] as $offset) {
            $page = \OmegaUp\DAO\Schools::searchForAdminReview(
                $prefix,
                $offset,
                2
            );
            $pageIds = array_column($page, 'school_id');
            $this->assertSame(array_slice($expected, $offset, 2), $pageIds);
            $actual = array_merge($actual, $pageIds);
        }

        $this->assertSame($expected, $actual);
        $this->assertCount(5, array_unique($actual));
        $this->assertSame([], \OmegaUp\DAO\Schools::searchForAdminReview(
            $prefix,
            5,
            2
        ));
    }

    public function testEmptySearchReturnsNoResults() {
        $this->assertSame(
            [],
            \OmegaUp\DAO\Schools::searchForAdminReview('', 0, 10)
        );

        $this->assertSame(
            [],
            \OmegaUp\DAO\Schools::searchForAdminReview('   ', 0, 10)
        );
    }
}
