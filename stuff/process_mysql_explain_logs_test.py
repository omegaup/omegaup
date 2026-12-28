#!/usr/bin/env python3
'''Unit tests for the MySQL EXPLAIN log processor.'''

import logging
from pathlib import Path
from typing import Any, List, Optional, Tuple

import pytest
from mysql.connector import Error as MySQLError  # type: ignore

from process_mysql_explain_logs import (
    AllowlistValidationError,
    InefficientQueryResult,
    KnownQuery,
    _main,
    build_inefficiency_key,
    build_query_family,
    compare_results_with_allowlist,
    deduplicate_results,
    explain_queries,
    get_comparison_exit_code,
    load_allowlist,
    log_allowlist_comparison,
    normalize_query,
    save_to_csv,
    sort_results_for_csv,
)


def _result(
    query_id: str,
    normalized_query: str,
    table: str,
) -> InefficientQueryResult:
    return {
        'Query ID': query_id,
        'Normalized Query': normalized_query,
        'Query Family': build_query_family(normalized_query),
        'Table': table,
    }


def _allowlist_entry(
    normalized_query: str,
    table: str,
) -> KnownQuery:
    return {
        'normalized_query': normalized_query,
        'table': table,
        'issue': 10108,
        'reason': 'Known query pending optimization',
    }


@pytest.mark.parametrize(
    ('query', 'expected'),
    [
        (
            'SELECT * FROM Users WHERE user_id = 123',
            'SELECT * FROM Users WHERE user_id = ?',
        ),
        (
            "SELECT * FROM Users WHERE username = 'alice'",
            'SELECT * FROM Users WHERE username = ?',
        ),
        (
            'SELECT * FROM Users WHERE username = "alice"',
            'SELECT * FROM Users WHERE username = ?',
        ),
    ],
)
def test_normalize_query_replaces_literals(
    query: str,
    expected: str,
) -> None:
    '''Literal values are replaced with placeholders.'''
    assert normalize_query(query) == expected


@pytest.mark.parametrize(
    'literal',
    [
        "'O''Brien'",
        r"'O\'Brien'",
        '"O""Brien"',
        r'"O\"Brien"',
    ],
    ids=[
        'single-doubled',
        'single-backslash',
        'double-doubled',
        'double-backslash',
    ],
)
def test_escaped_quotes_share_allowlist_key(literal: str) -> None:
    '''Escaped quotes normalize to one placeholder and match the allowlist.'''
    query = 'SELECT * FROM Users WHERE name = '
    suffix = " AND status = 'active' AND user_id = 42"
    expected = query + '? AND status = ? AND user_id = ?'
    plain = _result('1', normalize_query(query + "'Alice'" + suffix), 'Users')
    escaped = _result('2', normalize_query(query + literal + suffix), 'Users')

    assert escaped['Normalized Query'] == expected
    assert build_inefficiency_key(escaped) == build_inefficiency_key(plain)

    comparison = compare_results_with_allowlist(
        [escaped],
        [_allowlist_entry(expected, 'Users')],
    )
    assert comparison.known_results == [escaped]
    assert not comparison.new_results


def test_normalize_query_collapses_whitespace() -> None:
    '''Equivalent formatting produces the same normalized query.'''
    single_line = 'SELECT * FROM Users WHERE user_id = 10'
    multiline = '''
        SELECT  *
        FROM Users
        WHERE user_id = 20
    '''

    expected = 'SELECT * FROM Users WHERE user_id = ?'
    assert normalize_query(single_line) == expected
    assert normalize_query(multiline) == expected


def test_normalize_query_handles_complex_collisions() -> None:
    '''Complex quote, number, and space variants normalize identically.'''
    query1 = (
        "SELECT * FROM Users WHERE name = 'Alice' AND id = 10 AND "
        "status = 'active'"
    )
    query2 = (
        'SELECT *  FROM   Users\nWHERE  name = "Alice"   AND id = 9999\n'
        'AND status = "active"'
    )
    assert normalize_query(query1) == normalize_query(query2)
    assert normalize_query(query1) == (
        'SELECT * FROM Users WHERE name = ? AND id = ? AND status = ?'
    )


def test_normalize_query_preserves_query_structure() -> None:
    '''Structurally different queries remain different.'''
    select_all = 'SELECT * FROM Users WHERE user_id = 10'
    select_username = 'SELECT username FROM Users WHERE user_id = 10'

    assert normalize_query(select_all) != normalize_query(select_username)


@pytest.mark.parametrize(
    'normalized_query',
    [
        'SELECT * FROM Users WHERE user_id IN (?)',
        'SELECT * FROM Users WHERE user_id IN (?, ?)',
        'SELECT * FROM Users WHERE user_id IN (?,?,?)',
    ],
)
def test_build_query_family_groups_variable_in_lists(
    normalized_query: str,
) -> None:
    '''Placeholder lists of different sizes belong to the same family.'''
    expected = 'SELECT * FROM Users WHERE user_id IN (?)'
    assert build_query_family(normalized_query) == expected


def test_build_query_family_preserves_query_structure() -> None:
    '''Structurally different predicates remain in different families.'''
    equals = 'SELECT * FROM Users WHERE user_id = ?'
    in_list = 'SELECT * FROM Users WHERE user_id IN (?, ?)'

    assert build_query_family(equals) != build_query_family(in_list)


def test_inefficiency_key_does_not_depend_on_query_id() -> None:
    '''Log ordering does not affect an inefficiency identity.'''
    first = _result('1', 'SELECT * FROM Users', 'Users')
    second = _result('20', 'SELECT * FROM Users', 'Users')

    assert build_inefficiency_key(first) == build_inefficiency_key(second)


def test_inefficiency_key_includes_table() -> None:
    '''Different problematic tables have different identities.'''
    users = _result('1', 'SELECT * FROM Users JOIN Courses', 'Users')
    courses = _result('1', 'SELECT * FROM Users JOIN Courses', 'Courses')

    assert build_inefficiency_key(users) != build_inefficiency_key(courses)


def test_compare_results_with_allowlist_classifies_each_identity() -> None:
    '''Results are grouped using the normalized query and table.'''
    normalized_query = 'SELECT * FROM Users JOIN Courses'
    known = _result('1', normalized_query, 'Users')
    new = _result('1', normalized_query, 'Courses')
    not_detected = _allowlist_entry(
        'SELECT * FROM Problems',
        'Problems',
    )

    comparison = compare_results_with_allowlist(
        [known, new],
        [
            _allowlist_entry(normalized_query, 'Users'),
            not_detected,
        ],
    )

    assert comparison.known_results == [known]
    assert comparison.new_results == [new]
    assert comparison.not_detected_entries == [not_detected]


def test_compare_results_with_allowlist_does_not_use_query_family() -> None:
    '''Queries in one family still need their own allowlist entry.'''
    detected = _result(
        '1',
        'SELECT * FROM Users WHERE user_id IN (?, ?, ?)',
        'Users',
    )
    allowlist_entry = _allowlist_entry(
        'SELECT * FROM Users WHERE user_id IN (?, ?)',
        'Users',
    )

    comparison = compare_results_with_allowlist(
        [detected],
        [allowlist_entry],
    )

    assert not comparison.known_results
    assert comparison.new_results == [detected]
    assert comparison.not_detected_entries == [allowlist_entry]


def test_compare_results_multi_table_join_partial_and_full_allowlist() -> None:
    '''Multi-table joins with multiple tables evaluate each independently.'''
    join_query = (
        'SELECT * FROM Users u INNER JOIN Identities i '
        'ON u.user_id = i.user_id '
        'INNER JOIN Problemsets p ON p.problemset_id = ?'
    )
    result_users = _result('1', join_query, 'u')
    result_identities = _result('1', join_query, 'i')
    result_problemsets = _result('1', join_query, 'p')

    # Scenario A: partial allowlist ('u' and 'i' allowlisted, 'p' is not)
    partial_allowlist = [
        _allowlist_entry(join_query, 'u'),
        _allowlist_entry(join_query, 'i'),
    ]
    comparison_partial = compare_results_with_allowlist(
        [result_users, result_identities, result_problemsets],
        partial_allowlist,
    )
    assert comparison_partial.known_results == [
        result_users,
        result_identities,
    ]
    assert comparison_partial.new_results == [result_problemsets]
    assert get_comparison_exit_code(comparison_partial) == 0

    # Scenario B: full allowlist (all 3 tables allowlisted)
    full_allowlist = partial_allowlist + [_allowlist_entry(join_query, 'p')]
    comparison_full = compare_results_with_allowlist(
        [result_users, result_identities, result_problemsets],
        full_allowlist,
    )
    assert comparison_full.known_results == [
        result_users,
        result_identities,
        result_problemsets,
    ]
    assert not comparison_full.new_results
    assert get_comparison_exit_code(comparison_full) == 0


def test_log_allowlist_comparison_reports_new_results(
    caplog: pytest.LogCaptureFixture,
) -> None:
    '''The summary identifies new inefficient query-table pairs.'''
    detected = _result('1', 'SELECT * FROM Users', 'Users')
    comparison = compare_results_with_allowlist([detected], [])

    with caplog.at_level(logging.WARNING):
        log_allowlist_comparison(comparison)

    assert '0 known, 1 new, 0 allowlist entries not detected' in (
        caplog.messages
    )
    assert 'New inefficient query for table Users: SELECT * FROM Users' in (
        caplog.messages
    )


def test_comparison_exit_code_returns_zero_even_for_new_results() -> None:
    '''New results return 0 while detection is non-blocking (#10406).'''
    normalized_query = 'SELECT * FROM Users WHERE user_id = ?'
    detected = _result('1', normalized_query, 'Users')
    allowlist_entry = _allowlist_entry(normalized_query, 'Users')

    known = compare_results_with_allowlist([detected], [allowlist_entry])
    not_detected = compare_results_with_allowlist([], [allowlist_entry])
    new = compare_results_with_allowlist([detected], [])

    assert get_comparison_exit_code(known) == 0
    assert get_comparison_exit_code(not_detected) == 0
    assert get_comparison_exit_code(new) == 0


def test_deduplicate_results_uses_query_and_table() -> None:
    '''Only duplicate records for the same query and table are removed.'''
    first = _result('1', 'SELECT * FROM Users JOIN Courses', 'Users')
    duplicate = _result('2', 'SELECT * FROM Users JOIN Courses', 'Users')
    other_table = _result(
        '2',
        'SELECT * FROM Users JOIN Courses',
        'Courses',
    )

    assert deduplicate_results([
        first,
        duplicate,
        other_table,
    ]) == [first, other_table]


def test_deduplicate_results_does_not_use_query_family() -> None:
    '''Queries in the same family are not removed as duplicates.'''
    two_values = _result(
        '1',
        'SELECT * FROM Users WHERE user_id IN (?, ?)',
        'Users',
    )
    three_values = _result(
        '2',
        'SELECT * FROM Users WHERE user_id IN (?, ?, ?)',
        'Users',
    )

    assert deduplicate_results([
        two_values,
        three_values,
    ]) == [two_values, three_values]


def test_sort_results_for_csv_uses_review_order() -> None:
    '''CSV rows are ordered by family, normalized query, table and ID.'''
    second_id = _result('2', 'SELECT * FROM B', 'Users')
    first_id = _result('1', 'SELECT * FROM B', 'Users')
    other_table = _result('3', 'SELECT * FROM B', 'Courses')
    first_family = _result('4', 'SELECT * FROM A', 'Users')

    assert sort_results_for_csv([
        second_id,
        other_table,
        first_family,
        first_id,
    ]) == [first_family, other_table, first_id, second_id]


def test_load_allowlist_accepts_an_empty_list(
    tmp_path: Path,
) -> None:
    '''An empty versioned allowlist is valid.'''
    allowlist = tmp_path / 'allowlist.yml'
    allowlist.write_text(
        'version: 1\nentries: []\n',
        encoding='utf-8',
    )

    assert not load_allowlist(str(allowlist))


def test_load_allowlist_accepts_valid_entries(
    tmp_path: Path,
) -> None:
    '''Valid entries preserve their order and fields.'''
    allowlist = tmp_path / 'allowlist.yml'
    allowlist.write_text(
        '''
version: 1
entries:
  - normalized_query: SELECT * FROM Contests WHERE contest_id = ?
    table: Contests
    issue: 10130
    reason: Known query pending optimization
  - normalized_query: SELECT * FROM Problems WHERE alias = ?
    table: Problems
    issue: 10131
    reason: Full scan accepted for this small table
'''.lstrip(),
        encoding='utf-8',
    )

    assert load_allowlist(str(allowlist)) == [
        {
            'normalized_query': (
                'SELECT * FROM Contests WHERE contest_id = ?'
            ),
            'table': 'Contests',
            'issue': 10130,
            'reason': 'Known query pending optimization',
        },
        {
            'normalized_query': 'SELECT * FROM Problems WHERE alias = ?',
            'table': 'Problems',
            'issue': 10131,
            'reason': 'Full scan accepted for this small table',
        },
    ]


def test_load_allowlist_rejects_a_missing_file(
    tmp_path: Path,
) -> None:
    '''A missing allowlist has a clear error.'''
    missing_path = tmp_path / 'missing.yml'

    with pytest.raises(FileNotFoundError, match='Allowlist file not found'):
        load_allowlist(str(missing_path))


def test_load_allowlist_rejects_invalid_yaml(
    tmp_path: Path,
) -> None:
    '''Invalid YAML has a clear validation error.'''
    allowlist = tmp_path / 'allowlist.yml'
    allowlist.write_text(
        'version: 1\nentries: [\n',
        encoding='utf-8',
    )

    with pytest.raises(AllowlistValidationError, match='Invalid YAML'):
        load_allowlist(str(allowlist))


@pytest.mark.parametrize(
    ('content', 'message'),
    [
        (
            '',
            'must be a mapping',
        ),
        (
            '   \n   \n',
            'must be a mapping',
        ),
        (
            '- version: 1\n- entries: []\n',
            'must be a mapping',
        ),
        (
            'version: 1\n',
            'must contain exactly the fields',
        ),
        (
            'entries: []\n',
            'must contain exactly the fields',
        ),
        (
            'version: 1\nentries: []\nextra_field: true\n',
            'must contain exactly the fields',
        ),
        (
            'version: 2\nentries: []\n',
            'version must be 1',
        ),
        (
            'version: 1\nentries: {}\n',
            'entries.*must be a list',
        ),
        (
            '''
version: 1
entries:
  - "not a mapping"
'''.lstrip(),
            'must be a mapping',
        ),
        (
            '''
version: 1
entries:
  - normalized_query: SELECT * FROM Contests
    table: Contests
    issue: 10130
'''.lstrip(),
            'must contain exactly',
        ),
        (
            '''
version: 1
entries:
  - normalized_query: SELECT * FROM Contests
    table: Contests
    issue: 10130
    reason: Known query
    extra_field: unexpected
'''.lstrip(),
            'must contain exactly',
        ),
        (
            '''
version: 1
entries:
  - normalized_query: ""
    table: Contests
    issue: 10130
    reason: Known query
'''.lstrip(),
            'must be a non-empty string',
        ),
        (
            '''
version: 1
entries:
  - normalized_query: SELECT * FROM Contests
    table: " Contests "
    issue: 10130
    reason: Known query
'''.lstrip(),
            'must not have leading or trailing whitespace',
        ),
        (
            '''
version: 1
entries:
  - normalized_query: SELECT * FROM Contests
    table: Contests
    issue: 0
    reason: Known query
'''.lstrip(),
            'issue.*must be a positive integer',
        ),
        (
            '''
version: 1
entries:
  - normalized_query: SELECT * FROM Contests
    table: Contests
    issue: -10
    reason: Known query
'''.lstrip(),
            'issue.*must be a positive integer',
        ),
        (
            '''
version: 1
entries:
  - normalized_query: SELECT * FROM Contests
    table: Contests
    issue: true
    reason: Known query
'''.lstrip(),
            'issue.*must be a positive integer',
        ),
        (
            '''
version: 1
entries:
  - normalized_query: SELECT * FROM Contests
    table: Contests
    issue: "10130"
    reason: Known query
'''.lstrip(),
            'issue.*must be a positive integer',
        ),
        (
            '''
version: 1
entries:
  - normalized_query: SELECT * FROM Contests WHERE contest_id = 10
    table: Contests
    issue: 10130
    reason: Known query
'''.lstrip(),
            'must already be normalized',
        ),
    ],
)
def test_load_allowlist_rejects_invalid_schemas(
    tmp_path: Path,
    content: str,
    message: str,
) -> None:
    '''Invalid schema values are rejected with a useful message.'''
    allowlist = tmp_path / 'allowlist.yml'
    allowlist.write_text(content, encoding='utf-8')

    with pytest.raises(AllowlistValidationError, match=message):
        load_allowlist(str(allowlist))


def test_load_allowlist_rejects_duplicate_identities(
    tmp_path: Path,
) -> None:
    '''The same normalized query and table cannot appear twice.'''
    allowlist = tmp_path / 'allowlist.yml'
    allowlist.write_text(
        '''
version: 1
entries:
  - normalized_query: SELECT * FROM Contests
    table: Contests
    issue: 10130
    reason: First entry
  - normalized_query: SELECT * FROM Contests
    table: Contests
    issue: 10131
    reason: Duplicate entry
'''.lstrip(),
        encoding='utf-8',
    )

    with pytest.raises(AllowlistValidationError, match='duplicates'):
        load_allowlist(str(allowlist))


def test_save_to_csv_returns_none_when_makedirs_fails(
    monkeypatch: pytest.MonkeyPatch,
    caplog: pytest.LogCaptureFixture,
) -> None:
    '''A filesystem error in os.makedirs is reported, not raised.'''
    def _fail_makedirs(*args: Any, **kwargs: Any) -> None:
        raise PermissionError('Permission denied')

    monkeypatch.setattr(
        'process_mysql_explain_logs.os.makedirs',
        _fail_makedirs,
    )

    results = [_result('1', 'SELECT * FROM Users', 'Users')]
    with caplog.at_level(logging.ERROR):
        assert save_to_csv(results) is None

    assert 'Failed to save CSV' in caplog.text


def test_save_to_csv_returns_none_when_open_fails(
    monkeypatch: pytest.MonkeyPatch,
    tmp_path: Path,
    caplog: pytest.LogCaptureFixture,
) -> None:
    '''A filesystem error while writing the file is reported, not raised.'''
    monkeypatch.chdir(tmp_path)

    def _fail_open(*args: Any, **kwargs: Any) -> Any:
        raise PermissionError('Permission denied')

    monkeypatch.setattr('builtins.open', _fail_open)

    results = [_result('1', 'SELECT * FROM Users', 'Users')]
    with caplog.at_level(logging.ERROR):
        assert save_to_csv(results) is None

    assert 'Failed to save CSV' in caplog.text


class _FakeConnection:
    def close(self) -> None:
        '''No-op close for the fake connection used in _main tests.'''


def test_main_exits_nonzero_when_csv_save_fails(
    monkeypatch: pytest.MonkeyPatch,
    caplog: pytest.LogCaptureFixture,
) -> None:
    '''A CSV write failure must produce a non-zero exit code.'''
    monkeypatch.setattr(
        'process_mysql_explain_logs.load_allowlist',
        lambda path: [_allowlist_entry('SELECT * FROM Users', 'Users')],
    )
    monkeypatch.setattr(
        'process_mysql_explain_logs.create_connection',
        lambda **kwargs: _FakeConnection(),
    )
    monkeypatch.setattr(
        'process_mysql_explain_logs.get_queries_from_general_log',
        lambda connection: ['SELECT * FROM Users'],
    )
    monkeypatch.setattr(
        'process_mysql_explain_logs.explain_queries',
        lambda connection, queries: [
            _result('1', 'SELECT * FROM Users', 'Users'),
        ],
    )
    monkeypatch.setattr(
        'process_mysql_explain_logs.save_to_csv',
        lambda results: None,
    )

    with caplog.at_level(logging.ERROR):
        with pytest.raises(SystemExit) as excinfo:
            _main()

    exit_exception: SystemExit = excinfo.value
    assert exit_exception.code == 1
    assert 'failed to save CSV' in caplog.text


def test_main_exits_zero_when_csv_save_succeeds(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    '''A successful CSV write keeps code 0 when queries are allowlisted.'''
    normalized_query = 'SELECT * FROM Users'
    monkeypatch.setattr(
        'process_mysql_explain_logs.load_allowlist',
        lambda path: [_allowlist_entry(normalized_query, 'Users')],
    )
    monkeypatch.setattr(
        'process_mysql_explain_logs.create_connection',
        lambda **kwargs: _FakeConnection(),
    )
    monkeypatch.setattr(
        'process_mysql_explain_logs.get_queries_from_general_log',
        lambda connection: [normalized_query],
    )
    monkeypatch.setattr(
        'process_mysql_explain_logs.explain_queries',
        lambda connection, queries: [
            _result('1', normalized_query, 'Users'),
        ],
    )
    monkeypatch.setattr(
        'process_mysql_explain_logs.save_to_csv',
        lambda results: 'stuff/inefficient_queries.csv',
    )

    with pytest.raises(SystemExit) as excinfo:
        _main()

    exit_exception: SystemExit = excinfo.value
    assert exit_exception.code == 0


def test_main_exits_zero_when_new_inefficient_query_detected(
    monkeypatch: pytest.MonkeyPatch,
    caplog: pytest.LogCaptureFixture,
) -> None:
    '''A new query not in allowlist keeps exit code 0 while non-blocking.'''
    monkeypatch.setattr(
        'process_mysql_explain_logs.load_allowlist',
        lambda path: [],
    )
    monkeypatch.setattr(
        'process_mysql_explain_logs.create_connection',
        lambda **kwargs: _FakeConnection(),
    )
    monkeypatch.setattr(
        'process_mysql_explain_logs.get_queries_from_general_log',
        lambda connection: ['SELECT * FROM Users'],
    )
    monkeypatch.setattr(
        'process_mysql_explain_logs.explain_queries',
        lambda connection, queries: [
            _result('1', 'SELECT * FROM Users', 'Users'),
        ],
    )
    monkeypatch.setattr(
        'process_mysql_explain_logs.save_to_csv',
        lambda results: 'stuff/inefficient_queries.csv',
    )

    with caplog.at_level(logging.WARNING):
        with pytest.raises(SystemExit) as excinfo:
            _main()

    exit_exception: SystemExit = excinfo.value
    assert exit_exception.code == 0
    assert 'New inefficient query for table Users' in caplog.text


def test_main_exits_zero_when_no_queries_in_log(
    monkeypatch: pytest.MonkeyPatch,
    caplog: pytest.LogCaptureFixture,
) -> None:
    '''When no queries are present in the general log, _main() exits with 0.'''
    monkeypatch.setattr(
        'process_mysql_explain_logs.load_allowlist',
        lambda path: [],
    )
    monkeypatch.setattr(
        'process_mysql_explain_logs.create_connection',
        lambda **kwargs: _FakeConnection(),
    )
    monkeypatch.setattr(
        'process_mysql_explain_logs.get_queries_from_general_log',
        lambda connection: [],
    )

    with caplog.at_level(logging.WARNING):
        with pytest.raises(SystemExit) as excinfo:
            _main()

    exit_exception: SystemExit = excinfo.value
    assert exit_exception.code == 0
    assert 'No queries found in the general log' in caplog.text


def test_main_exits_nonzero_when_connection_fails(
    monkeypatch: pytest.MonkeyPatch,
    caplog: pytest.LogCaptureFixture,
) -> None:
    '''When database connection fails, _main() exits with 1.'''
    monkeypatch.setattr(
        'process_mysql_explain_logs.load_allowlist',
        lambda path: [],
    )
    monkeypatch.setattr(
        'process_mysql_explain_logs.create_connection',
        lambda **kwargs: None,
    )

    with caplog.at_level(logging.ERROR):
        with pytest.raises(SystemExit) as excinfo:
            _main()

    exit_exception: SystemExit = excinfo.value
    assert exit_exception.code == 1
    assert 'Could not connect to MySQL' in caplog.text


def test_main_exits_nonzero_when_allowlist_fails_to_load(
    monkeypatch: pytest.MonkeyPatch,
    caplog: pytest.LogCaptureFixture,
) -> None:
    '''When allowlist cannot be loaded, _main() exits with 1.'''
    def _fail_load(path: str) -> Any:
        raise AllowlistValidationError('Corrupt allowlist file')

    monkeypatch.setattr(
        'process_mysql_explain_logs.load_allowlist',
        _fail_load,
    )

    with caplog.at_level(logging.ERROR):
        with pytest.raises(SystemExit) as excinfo:
            _main()

    exit_exception: SystemExit = excinfo.value
    assert exit_exception.code == 1
    assert 'Failed to load allowlist' in caplog.text


class _FakeExplainCursor:
    '''Minimal DB cursor stub that records executed EXPLAIN queries.'''

    description = [
        ('id',),
        ('select_type',),
        ('table',),
        ('type',),
        ('possible_keys',),
        ('key',),
        ('Extra',),
    ]

    def __init__(
        self,
        executed: List[str],
        fail_substring: Optional[str] = None,
    ) -> None:
        self._executed = executed
        self._fail_substring = fail_substring

    def execute(self, sql: str) -> None:
        '''Record an executed SQL statement and optionally raise an error.'''
        self._executed.append(sql)
        if self._fail_substring and self._fail_substring in sql:
            raise MySQLError('syntax error')

    def fetchall(self) -> List[Tuple[Any, ...]]:
        '''Return a single full-table-scan EXPLAIN row.'''
        return [(1, 'SIMPLE', 'Users', 'ALL', None, None, 'Using where')]

    def close(self) -> None:
        '''No-op cursor close.'''


class _FakeExplainConn:
    '''Minimal DB connection stub returning _FakeExplainCursor.'''

    def __init__(
        self,
        executed: List[str],
        fail_substring: Optional[str] = None,
    ) -> None:
        self._executed = executed
        self._fail_substring = fail_substring

    def cursor(self) -> _FakeExplainCursor:
        '''Return a recording cursor stub.'''
        return _FakeExplainCursor(self._executed, self._fail_substring)


def test_explain_queries_deduplicates_normalized_sql_before_explain(
    caplog: pytest.LogCaptureFixture,
) -> None:
    '''Identical normalized SQL runs EXPLAIN once while distinct forms run.'''
    executed: List[str] = []

    with caplog.at_level(logging.WARNING):
        rows = explain_queries(
            _FakeExplainConn(executed),  # type: ignore[arg-type]
            [
                ('SELECT * FROM Users WHERE username = "alice"',),
                ("SELECT * FROM Users WHERE username = 'bob'",),
                ('SELECT * FROM Users WHERE user_id IN (1)',),
                ('SELECT * FROM Users WHERE user_id IN (2, 3)',),
            ],
        )

    assert executed == [
        'EXPLAIN SELECT * FROM Users WHERE username = "alice"',
        'EXPLAIN SELECT * FROM Users WHERE user_id IN (1)',
        'EXPLAIN SELECT * FROM Users WHERE user_id IN (2, 3)',
    ]
    assert len(rows) == 3
    assert (
        '3 unique normalized queries explained out of 4 logged queries'
        in caplog.text
    )


def test_explain_queries_skips_duplicate_after_explain_error(
    caplog: pytest.LogCaptureFixture,
) -> None:
    '''Errors during EXPLAIN do not skip distinct queries or retry dupes.'''
    executed: List[str] = []

    with caplog.at_level(logging.WARNING):
        rows = explain_queries(
            _FakeExplainConn(
                executed,
                fail_substring='broken_table',
            ),  # type: ignore[arg-type]
            [
                ('SELECT * FROM broken_table WHERE id = 1',),
                ('SELECT * FROM broken_table WHERE id = 2',),
                ('SELECT * FROM Users WHERE user_id = 5',),
            ],
        )

    assert executed == [
        'EXPLAIN SELECT * FROM broken_table WHERE id = 1',
        'EXPLAIN SELECT * FROM Users WHERE user_id = 5',
    ]
    assert len(rows) == 1
    assert rows[0]['Table'] == 'Users'
    assert (
        '2 unique normalized queries explained out of 3 logged queries'
        in caplog.text
    )
