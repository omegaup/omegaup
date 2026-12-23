<?php

/**
 * Tests for \OmegaUp\DAO\IdentitiesOrigins.
 */
class IdentitiesOriginsDAOTest extends \OmegaUp\Test\ControllerTestCase {
    private function assertDuplicateOriginRejected(callable $operation): void {
        try {
            $operation();
            $this->fail(
                'Expected DatabaseOperationException for duplicate origin'
            );
        } catch (\OmegaUp\Exceptions\DatabaseOperationException $e) {
            $this->assertTrue($e->isDuplicate());
        }
    }

    public function testRecordAndCheckGroupOrigin(): void {
        [
            'identity' => $creator,
        ] = \OmegaUp\Test\Factories\User::createGroupIdentityCreator();
        $creatorLogin = self::login($creator);
        ['group' => $groupA] = \OmegaUp\Test\Factories\Groups::createGroup();
        ['group' => $groupB] = \OmegaUp\Test\Factories\Groups::createGroup();
        [
            'teamGroup' => $teamGroup,
        ] = \OmegaUp\Test\Factories\Groups::createTeamsGroup(
            $creator,
            login: $creatorLogin
        );
        ['identity' => $identity] = \OmegaUp\Test\Factories\User::createUser();

        $identityId = intval($identity->identity_id);
        $groupAId = intval($groupA->group_id);
        $groupBId = intval($groupB->group_id);
        $teamGroupId = intval($teamGroup->team_group_id);

        $this->assertFalse(
            \OmegaUp\DAO\IdentitiesOrigins::isOriginIdentityInGroup(
                $identityId,
                $groupAId
            )
        );

        \OmegaUp\DAO\IdentitiesOrigins::recordGroupOrigin(
            $identityId,
            $groupAId
        );

        // Re-registering the same or another regular group must fail and
        // preserve the original group association.
        $this->assertDuplicateOriginRejected(
            function () use ($identityId, $groupAId): void {
                \OmegaUp\DAO\IdentitiesOrigins::recordGroupOrigin(
                    $identityId,
                    $groupAId
                );
            }
        );
        $this->assertDuplicateOriginRejected(
            function () use ($identityId, $groupBId): void {
                \OmegaUp\DAO\IdentitiesOrigins::recordGroupOrigin(
                    $identityId,
                    $groupBId
                );
            }
        );

        // Attempting to switch to a team group must fail and preserve the
        // original regular group association.
        $this->assertDuplicateOriginRejected(
            function () use ($identityId, $teamGroupId): void {
                \OmegaUp\DAO\IdentitiesOrigins::recordTeamGroupOrigin(
                    $identityId,
                    $teamGroupId
                );
            }
        );

        $this->assertTrue(
            \OmegaUp\DAO\IdentitiesOrigins::isOriginIdentityInGroup(
                $identityId,
                $groupAId
            )
        );
        $this->assertFalse(
            \OmegaUp\DAO\IdentitiesOrigins::isOriginIdentityInGroup(
                $identityId,
                $groupBId
            )
        );
        $this->assertFalse(
            \OmegaUp\DAO\IdentitiesOrigins::isOriginIdentityInTeamGroup(
                $identityId,
                $teamGroupId
            )
        );
    }

    public function testRecordAndCheckTeamGroupOrigin(): void {
        [
            'identity' => $creator,
        ] = \OmegaUp\Test\Factories\User::createGroupIdentityCreator();
        $creatorLogin = self::login($creator);
        [
            'teamGroup' => $teamGroupA,
        ] = \OmegaUp\Test\Factories\Groups::createTeamsGroup(
            $creator,
            login: $creatorLogin
        );
        [
            'teamGroup' => $teamGroupB,
        ] = \OmegaUp\Test\Factories\Groups::createTeamsGroup(
            $creator,
            login: $creatorLogin
        );
        [
            'group' => $regularGroup,
        ] = \OmegaUp\Test\Factories\Groups::createGroup();
        ['identity' => $identity] = \OmegaUp\Test\Factories\User::createUser();

        $identityId = intval($identity->identity_id);
        $teamGroupAId = intval($teamGroupA->team_group_id);
        $teamGroupBId = intval($teamGroupB->team_group_id);
        $regularGroupId = intval($regularGroup->group_id);

        \OmegaUp\DAO\IdentitiesOrigins::recordTeamGroupOrigin(
            $identityId,
            $teamGroupAId
        );

        // Re-registering the same or another team group must fail and
        // preserve the original team group association.
        $this->assertDuplicateOriginRejected(
            function () use ($identityId, $teamGroupAId): void {
                \OmegaUp\DAO\IdentitiesOrigins::recordTeamGroupOrigin(
                    $identityId,
                    $teamGroupAId
                );
            }
        );
        $this->assertDuplicateOriginRejected(
            function () use ($identityId, $teamGroupBId): void {
                \OmegaUp\DAO\IdentitiesOrigins::recordTeamGroupOrigin(
                    $identityId,
                    $teamGroupBId
                );
            }
        );

        // Attempting to switch to a regular group must fail and preserve the
        // original team group association.
        $this->assertDuplicateOriginRejected(
            function () use ($identityId, $regularGroupId): void {
                \OmegaUp\DAO\IdentitiesOrigins::recordGroupOrigin(
                    $identityId,
                    $regularGroupId
                );
            }
        );

        $this->assertTrue(
            \OmegaUp\DAO\IdentitiesOrigins::isOriginIdentityInTeamGroup(
                $identityId,
                $teamGroupAId
            )
        );
        $this->assertFalse(
            \OmegaUp\DAO\IdentitiesOrigins::isOriginIdentityInTeamGroup(
                $identityId,
                $teamGroupBId
            )
        );
        $this->assertFalse(
            \OmegaUp\DAO\IdentitiesOrigins::isOriginIdentityInGroup(
                $identityId,
                $regularGroupId
            )
        );
    }
}
