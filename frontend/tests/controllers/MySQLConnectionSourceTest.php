<?php

/**
 * Tests for the SQL source attribution log written by \OmegaUp\MySQLConnection.
 */
class MySQLConnectionSourceTest extends \OmegaUp\Test\ControllerTestCase {
    public function setUp(): void {
        parent::setUp();
        if (!defined('DUMP_MYSQL_SQL_SOURCES')) {
            $this->markTestSkipped('SQL source attribution is disabled.');
        }
    }

    /**
     * @return list<array<string, mixed>>
     */
    private static function readSourceRecords(string $marker): array {
        if (!file_exists(OMEGAUP_MYSQL_SQL_SOURCES_LOG_FILE)) {
            return [];
        }
        $records = [];
        $lines = file(
            OMEGAUP_MYSQL_SQL_SOURCES_LOG_FILE,
            FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES
        );
        foreach ($lines ?: [] as $line) {
            /** @var null|array<string, mixed> */
            $record = json_decode($line, true);
            if (
                !is_array($record) ||
                strpos(strval($record['sql'] ?? ''), $marker) === false
            ) {
                continue;
            }
            $records[] = $record;
        }
        return $records;
    }

    public function testQueryRecordsTheApplicationCallSite(): void {
        $marker = uniqid('source_marker_');
        $connection = \OmegaUp\MySQLConnection::getInstance();
        /** @var null|string */
        $value = $connection->GetOne('SELECT ? AS m;', [$marker]);
        $expectedLine = __LINE__ - 1;
        $this->assertSame($marker, $value);

        $records = self::readSourceRecords($marker);

        // Exactly one record per Query(), with the bound SQL.
        $this->assertCount(1, $records);
        $this->assertSame("SELECT '{$marker}' AS m;", $records[0]['sql']);
        $this->assertSame(self::class, $records[0]['class']);
        $this->assertSame(__FUNCTION__, $records[0]['method']);
        $this->assertSame(
            'frontend/tests/controllers/MySQLConnectionSourceTest.php',
            $records[0]['file']
        );
        $this->assertSame($expectedLine, $records[0]['line']);
        $this->assertSame(
            ['sql', 'class', 'method', 'file', 'line'],
            array_keys($records[0])
        );
    }

    public function testQueryDoesNotRecordStatementsThatAreNotExplained(): void {
        $marker = uniqid('source_marker_');
        \OmegaUp\MySQLConnection::getInstance()->Execute(
            "SHOW WARNINGS /* {$marker} */"
        );

        $this->assertSame([], self::readSourceRecords($marker));
    }
}
