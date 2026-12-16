<?php

/**
 * Tests for \OmegaUp\DAO\IdentitiesOrigins.
 */
class IdentitiesOriginsDAOTest extends \OmegaUp\Test\ControllerTestCase {
    public function testRecordAndCheckGroupOrigin() {
        ['group' => $groupA] = \OmegaUp\Test\Factories\Groups::createGroup();
        ['group' => $groupB] = \OmegaUp\Test\Factories\Groups::createGroup();
        ['identity' => $identity] = \OmegaUp\Test\Factories\User::createUser();

        $identityId = intval($identity->identity_id);
        $groupAId = intval($groupA->group_id);
        $groupBId = intval($groupB->group_id);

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
        // Second write must preserve the original group via INSERT IGNORE.
        \OmegaUp\DAO\IdentitiesOrigins::recordGroupOrigin(
            $identityId,
            $groupBId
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
    }

    public function testRecordAndCheckTeamGroupOrigin() {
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

        \OmegaUp\DAO\IdentitiesOrigins::recordTeamGroupOrigin(
            $identityId,
            $teamGroupAId
        );
        // Second write must preserve the original team group via INSERT IGNORE.
        \OmegaUp\DAO\IdentitiesOrigins::recordTeamGroupOrigin(
            $identityId,
            $teamGroupBId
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
                intval($regularGroup->group_id)
            )
        );
    }
}
