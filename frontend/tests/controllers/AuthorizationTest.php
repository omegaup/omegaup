<?php

/**
 * Tests for the permissions that are kept during a request.
 */
class AuthorizationTest extends \OmegaUp\Test\ControllerTestCase {
    /**
     * Permissions are only loaded once per request, but any change to them
     * needs to be noticed immediately.
     */
    public function testChangesAreNoticed() {
        ['identity' => $identity] = \OmegaUp\Test\Factories\User::createUser();
        ['identity' => $other] = \OmegaUp\Test\Factories\User::createUser();
        $problem = \OmegaUp\Test\Factories\Problem::createProblem()['problem'];
        $isAdmin = fn (\OmegaUp\DAO\VO\Identities $identity) => (
            \OmegaUp\Authorization::isProblemAdmin($identity, $problem)
        );
        $role = new \OmegaUp\DAO\VO\UserRoles([
            'user_id' => $identity->user_id,
            'role_id' => \OmegaUp\Authorization::ADMIN_ROLE,
            'acl_id' => $problem->acl_id,
        ]);

        $this->assertFalse($isAdmin($identity));
        \OmegaUp\DAO\UserRoles::create($role);
        $this->assertTrue($isAdmin($identity));
        $this->assertFalse($isAdmin($other));
        \OmegaUp\DAO\UserRoles::delete($role);
        $this->assertFalse($isAdmin($identity));

        // The same, but through a group.
        [
            'group' => $group,
        ] = \OmegaUp\Test\Factories\Groups::createGroup();
        \OmegaUp\DAO\GroupRoles::create(new \OmegaUp\DAO\VO\GroupRoles([
            'group_id' => $group->group_id,
            'role_id' => \OmegaUp\Authorization::ADMIN_ROLE,
            'acl_id' => $problem->acl_id,
        ]));
        $this->assertFalse($isAdmin($identity));
        $membership = new \OmegaUp\DAO\VO\GroupsIdentities([
            'group_id' => $group->group_id,
            'identity_id' => $identity->identity_id,
        ]);
        \OmegaUp\DAO\GroupsIdentities::create($membership);
        $this->assertTrue($isAdmin($identity));
        \OmegaUp\DAO\GroupsIdentities::delete($membership);
        $this->assertFalse($isAdmin($identity));
    }

    public function testAnyWriteDiscardsPermissions() {
        ['identity' => $identity] = \OmegaUp\Test\Factories\User::createUser();
        $queries = self::countQueries(function () use ($identity) {
            \OmegaUp\Authorization::isSystemAdmin($identity);
            \OmegaUp\Authorization::isSystemAdmin($identity);
            // The write itself, and loading the permissions again.
            \OmegaUp\DAO\Identities::update($identity);
            \OmegaUp\Authorization::isSystemAdmin($identity);
        });
        $this->assertSame(3, $queries);
    }

    public function testSystemAdminIsNotSharedBetweenIdentities() {
        ['identity' => $admin] = \OmegaUp\Test\Factories\User::createAdminUser();
        ['identity' => $identity] = \OmegaUp\Test\Factories\User::createUser();
        \OmegaUp\Authorization::clearCacheForTesting();

        $this->assertTrue(\OmegaUp\Authorization::isSystemAdmin($admin));
        $this->assertFalse(\OmegaUp\Authorization::isSystemAdmin($identity));
    }

    public function testPreload() {
        ['identity' => $author] = \OmegaUp\Test\Factories\User::createUser();
        $problems = [];
        for ($i = 0; $i < 4; $i++) {
            $problems[] = \OmegaUp\Test\Factories\Problem::createProblemWithAuthor(
                $author
            )['problem'];
        }
        $queries = self::countQueries(function () use ($author, $problems) {
            \OmegaUp\Authorization::preload(
                $author,
                array_column($problems, 'acl_id')
            );
            foreach ($problems as $problem) {
                $this->assertTrue(
                    \OmegaUp\Authorization::canEditProblem($author, $problem)
                );
            }
        });
        // One for the roles and another one for the owners.
        $this->assertSame(2, $queries);
    }
}
