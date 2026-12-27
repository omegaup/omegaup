<?php

class DbConfigTest extends \OmegaUp\Test\ControllerTestCase {
    public function testTimeSync() {
        /** @var \OmegaUp\Timestamp|null */
        $dbTime = \OmegaUp\MySQLConnection::getInstance()->GetOne(
            'SELECT NOW();'
        );

        $this->assertSame(\OmegaUp\Time::get(), $dbTime->time);
    }

    public function testPhpUtc() {
        $timezone = date_default_timezone_get();

        $this->assertSame('UTC', $timezone);
    }

    public function testDbUtc() {
        // Go to the DB

        /** @var null|string */
        $timediff = \OmegaUp\MySQLConnection::getInstance()->GetOne(
            'SELECT TIMEDIFF(NOW(), CONVERT_TZ(NOW(), @@session.time_zone, "+00:00")) d;'
        );

        $this->assertSame('00:00:00', $timediff);
    }

    public function testEmailsVerificationColumns() {
        ['user' => $user] = \OmegaUp\Test\Factories\User::createUser();
        $this->assertNotNull($user->main_email_id);
        $db = \OmegaUp\MySQLConnection::getInstance();

        /** @var array{verification_expires_at: \OmegaUp\Timestamp|null, verification_id: null|string, verified: bool}|null */
        $row = $db->GetRow(
            'SELECT `verified`, `verification_id`, `verification_expires_at`
            FROM `Emails` WHERE `email_id` = ?',
            [$user->main_email_id]
        );

        $this->assertNotNull($row);
        $this->assertSame(0, intval($row['verified']));
        $this->assertNull($row['verification_id']);
        $this->assertNull($row['verification_expires_at']);

        /** @var int|string */
        $indexCount = $db->GetOne(
            'SELECT COUNT(*) FROM information_schema.STATISTICS
            WHERE TABLE_SCHEMA = DATABASE()
            AND TABLE_NAME = "Emails"
            AND INDEX_NAME = "verification_id"'
        );
        $this->assertSame(1, intval($indexCount));
    }
}
