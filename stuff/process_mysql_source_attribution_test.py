#!/usr/bin/env python3
'''Unit tests for the SQL source attribution of inefficient queries.'''
import json
import logging
from pathlib import Path
from typing import Iterable, List
import pytest
import process_mysql_explain_logs
from process_mysql_explain_logs import (
    InefficientQueryResult,
    SourceAttributionIndex,
    _main,
    attribute_sources,
    canonicalize_captured_sql,
    build_inefficiency_key,
    deduplicate_results,
    load_source_attribution,
    log_attribution_summary,
    normalize_query,
    save_to_csv,
)
from process_mysql_explain_logs_test import (
    _FakeConnection,
    _result,
)


def _attribute_one(
    result: InefficientQueryResult,
    index: SourceAttributionIndex,
) -> InefficientQueryResult:
    return attribute_sources([result], index)[0]


def _source_record(
    sql: str,
    method: str = 'getByPK',
    line: int = 10,
    php_class: str = 'OmegaUp\\DAO\\Users',
    file: str = 'frontend/server/src/DAO/Users.php',
) -> str:
    return json.dumps({
        'sql': sql,
        'class': php_class,
        'method': method,
        'file': file,
        'line': line,
    })


def _write_sources(path: Path, lines: Iterable[str]) -> str:
    path.write_text('\n'.join(lines) + '\n', encoding='utf-8')
    return str(path)


def _query_result(
    query: str,
    table: str = 'Users',
    query_id: str = '1',
) -> InefficientQueryResult:
    result = _result(query_id, normalize_query(query), table)
    result['Query'] = query
    return result


def test_attribute_sources_matches_exact_sql(tmp_path: Path) -> None:
    '''A captured query with the same SQL is an exact match.'''
    query = 'SELECT * FROM Users WHERE user_id = 123'
    index = load_source_attribution(_write_sources(
        tmp_path / 'sources.jsonl',
        [_source_record(query)],
    ))
    result = _attribute_one(
        _query_result(query),
        index,
    )
    assert result['Source Match'] == 'exact'
    assert result['Source Locations'] == (
        'OmegaUp\\DAO\\Users::getByPK '
        '(frontend/server/src/DAO/Users.php:10) [exact]'
    )


def test_attribute_sources_recovers_locations_by_normalized_sql(
    tmp_path: Path,
) -> None:
    '''Other literals of the same query are matched after normalizing.'''
    index = load_source_attribution(_write_sources(
        tmp_path / 'sources.jsonl',
        [_source_record('SELECT * FROM Users WHERE  user_id = 456')],
    ))
    result = _attribute_one(
        _query_result('SELECT * FROM Users WHERE user_id = 123'),
        index,
    )
    assert result['Source Match'] == 'normalized'
    assert result['Source Locations'].endswith('[normalized]')
    assert 'getByPK' in result['Source Locations']


def test_attribute_sources_reports_multiple_locations(
    tmp_path: Path,
) -> None:
    '''Exact locations come first, followed by normalized-only ones.'''
    query = 'SELECT * FROM Users WHERE user_id = 1'
    index = load_source_attribution(_write_sources(
        tmp_path / 'sources.jsonl',
        [
            _source_record(query, method='exactCaller', line=5),
            _source_record(
                'SELECT * FROM Users WHERE user_id = 2',
                method='otherCaller',
                line=7,
            ),
            _source_record(
                'SELECT * FROM Users WHERE user_id = 3',
                method='otherCaller',
                line=7,
            ),
        ],
    ))
    result = _attribute_one(
        _query_result(query),
        index,
    )
    assert result['Source Match'] == 'exact+normalized'
    locations = result['Source Locations'].split(' | ')
    assert len(locations) == 2
    assert 'exactCaller' in locations[0] and locations[0].endswith('[exact]')
    assert 'otherCaller' in locations[1]
    assert locations[1].endswith('[normalized]')


def test_load_source_attribution_ignores_duplicate_records(
    tmp_path: Path,
) -> None:
    '''Many executions from one call site yield a single location.'''
    query = 'SELECT * FROM Users WHERE user_id = 1'
    index = load_source_attribution(_write_sources(
        tmp_path / 'sources.jsonl',
        [
            _source_record(query),
            _source_record(query),
            _source_record('SELECT * FROM Users WHERE user_id = 2'),
        ],
    ))
    result = _attribute_one(
        _query_result(query),
        index,
    )
    assert result['Source Locations'].count('getByPK') == 1


def test_attribute_sources_without_matching_location(
    tmp_path: Path,
) -> None:
    '''Results with no captured source are kept with empty attribution.'''
    index = load_source_attribution(_write_sources(
        tmp_path / 'sources.jsonl',
        [_source_record('SELECT * FROM Problems WHERE problem_id = 1')],
    ))
    result = _attribute_one(
        _query_result('SELECT * FROM Users WHERE user_id = 1'),
        index,
    )
    assert result['Source Match'] == 'none'
    assert result['Source Locations'] == ''


def test_load_source_attribution_with_missing_log(
    tmp_path: Path,
    caplog: pytest.LogCaptureFixture,
) -> None:
    '''A missing log yields an empty index and does not raise.'''
    with caplog.at_level(logging.WARNING):
        index = load_source_attribution(str(tmp_path / 'missing.jsonl'))
    assert index == SourceAttributionIndex(exact={}, normalized={})
    assert 'is not available' in caplog.text
    result = _attribute_one(
        _query_result('SELECT * FROM Users'),
        index,
    )
    assert result['Source Match'] == 'none'


def test_load_source_attribution_skips_malformed_records(
    tmp_path: Path,
) -> None:
    '''Corrupt or incomplete lines are ignored, valid ones are kept.'''
    query = 'SELECT * FROM Users WHERE user_id = 1'
    index = load_source_attribution(_write_sources(
        tmp_path / 'sources.jsonl',
        [
            'not json',
            '[1, 2, 3]',
            json.dumps({'sql': query}),
            json.dumps({
                'sql': query,
                'class': '',
                'method': 'm',
                'file': 'f.php',
                'line': 'x',
            }),
            _source_record(query),
        ],
    ))
    assert list(index.exact) == [query]
    assert len(index.exact[query]) == 1


def test_attribute_sources_preserves_inefficiency_identity(
    tmp_path: Path,
) -> None:
    '''Attribution does not change the results or their deduplication key.'''
    results = deduplicate_results([
        _query_result('SELECT * FROM Users WHERE user_id = 1', 'Users', '1'),
        _query_result('SELECT * FROM Users WHERE user_id = 2', 'Users', '2'),
        _query_result('SELECT * FROM Users WHERE user_id = 1', 'Roles', '1'),
    ])
    index = load_source_attribution(_write_sources(
        tmp_path / 'sources.jsonl',
        [_source_record('SELECT * FROM Users WHERE user_id = 9')],
    ))
    attributed = attribute_sources(results, index)
    assert [build_inefficiency_key(r) for r in attributed] == [
        build_inefficiency_key(r) for r in results
    ]
    assert len(attributed) == 2
    assert all(r['Source Match'] == 'normalized' for r in attributed)
    assert all('Source Match' not in r for r in results)


def test_log_attribution_summary_reports_coverage(
    caplog: pytest.LogCaptureFixture,
) -> None:
    '''The summary counts the pairs with any source location.'''
    first = _query_result('SELECT 1', 'Users', '1')
    second = _query_result('SELECT 2 FROM A', 'A', '2')
    first['Source Match'] = 'exact'
    second['Source Match'] = 'none'
    with caplog.at_level(logging.WARNING):
        log_attribution_summary([first, second])
    assert '1 of 2 inefficient query-table pairs' in caplog.text


def test_save_to_csv_includes_source_columns(
    monkeypatch: pytest.MonkeyPatch,
    tmp_path: Path,
) -> None:
    '''The CSV keeps the existing columns and appends the source ones.'''
    monkeypatch.chdir(tmp_path)
    result = _query_result('SELECT * FROM Users WHERE user_id = 1')
    result['Source Match'] = 'exact'
    result['Source Locations'] = 'A::b (f.php:1) [exact]'
    path = save_to_csv([result])
    assert path is not None
    header = (tmp_path / path).read_text(encoding='utf-8').splitlines()[0]
    assert header == (
        'Query ID,Query,Normalized Query,Query Family,Table,Type,Key,'
        'Possible Keys,Extra,Source Match,Source Locations'
    )


def test_main_writes_attribution_and_survives_missing_log(
    monkeypatch: pytest.MonkeyPatch,
    tmp_path: Path,
) -> None:
    '''_main() attributes sources and works without an attribution log.'''
    saved: List[List[InefficientQueryResult]] = []

    def fake_save_to_csv(results: List[InefficientQueryResult]) -> str:
        saved.append(results)
        return 'out.csv'

    query = 'SELECT * FROM Users WHERE user_id = 1'
    module = process_mysql_explain_logs
    monkeypatch.setattr(module, 'load_allowlist', lambda path: [])
    monkeypatch.setattr(
        module,
        'create_connection',
        lambda **kwargs: _FakeConnection(),
    )
    monkeypatch.setattr(
        module,
        'get_queries_from_general_log',
        lambda connection: [query],
    )
    monkeypatch.setattr(
        module,
        'explain_queries',
        lambda connection, queries: [_query_result(query)],
    )
    monkeypatch.setattr(
        module,
        'save_to_csv',
        fake_save_to_csv,
    )
    monkeypatch.setenv('OMEGAUP_SQL_SOURCES_LOG', str(tmp_path / 'none.jsonl'))
    with pytest.raises(SystemExit) as excinfo:
        _main()
    first_exit: SystemExit = excinfo.value
    assert first_exit.code == 0
    assert saved[0][0]['Source Match'] == 'none'
    monkeypatch.setenv(
        'OMEGAUP_SQL_SOURCES_LOG',
        _write_sources(tmp_path / 'sources.jsonl', [_source_record(query)]),
    )
    with pytest.raises(SystemExit) as excinfo:
        _main()
    second_exit: SystemExit = excinfo.value
    assert second_exit.code == 0
    assert saved[1][0]['Source Match'] == 'exact'


def test_captured_sql_matches_general_log_format(tmp_path: Path) -> None:
    '''Captured SQL is matched without the parts MySQL does not log.'''
    assert canonicalize_captured_sql(
        '\n  SELECT * FROM Users WHERE a = \'x;\' ; \n',
    ) == "SELECT * FROM Users WHERE a = 'x;'"
    index = load_source_attribution(_write_sources(
        tmp_path / 'sources.jsonl',
        [_source_record('  SELECT * FROM Users WHERE user_id = 1;\n')],
    ))
    result = _attribute_one(
        _query_result('SELECT * FROM Users WHERE user_id = 1'),
        index,
    )
    assert result['Source Match'] == 'exact'
