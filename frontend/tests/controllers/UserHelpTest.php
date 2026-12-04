<?php

class UserHelpTest extends \OmegaUp\Test\ControllerTestCase {
    public function testGetHelpForTypeScriptWithoutAuthentication(): void {
        $response = \OmegaUp\Controllers\User::getHelpForTypeScript(
            new \OmegaUp\Request([])
        );

        $this->assertSame('common_help', $response['entrypoint']);
        $this->assertSame([], $response['templateProperties']['payload']);
        $this->assertSame(
            'omegaupTitleHelp',
            $response['templateProperties']['title']->message
        );
    }
}
