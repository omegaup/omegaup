#!/usr/bin/env python3
'''Baseline EXPLAIN ANALYZE for /rank/ and /problem/collection/ queries.

Run against a MySQL instance with production-like or synthetic data:

  python3 stuff/benchmark_listing_queries.py \\
      --host 127.0.0.1 --user omegaup --password omegaup --database omegaup

Optional: --json-out /tmp/listing-baseline.json
'''
from __future__ import annotations

import argparse
import json
import os
import sys
from dataclasses import asdict, dataclass
from typing import Any, Dict, List, Optional, Sequence

try:
    import mysql.connector as mysql_connector
except ImportError:  # pragma: no cover
    mysql_connector = None  # type: ignore


QUERIES: List[Dict[str, Any]] = [
    {
        'id': 'rank_offset_shallow',
        'endpoint': '/rank/',
        'description': 'User_Rank offset pagination page 1',
        'sql': (
            'EXPLAIN ANALYZE SELECT ur.user_id, ur.ranking, '
            'ur.problems_solved_count, ur.score, ur.username, ur.name, '
            'ur.country_id, ur.timestamp, '
            'IFNULL(ur.classname, "user-rank-unranked") AS classname '
            'FROM User_Rank ur WHERE ur.ranking IS NOT NULL '
            'ORDER BY ur.ranking ASC LIMIT 0, 100'
        ),
    },
    {
        'id': 'rank_offset_deep',
        'endpoint': '/rank/',
        'description': 'User_Rank deep offset pagination',
        'sql': (
            'EXPLAIN ANALYZE SELECT ur.user_id, ur.ranking, '
            'ur.problems_solved_count, ur.score, ur.username, ur.name, '
            'ur.country_id, ur.timestamp, '
            'IFNULL(ur.classname, "user-rank-unranked") AS classname '
            'FROM User_Rank ur WHERE ur.ranking IS NOT NULL '
            'ORDER BY ur.ranking ASC LIMIT 5000, 100'
        ),
    },
    {
        'id': 'rank_keyset',
        'endpoint': '/rank/',
        'description': 'User_Rank keyset pagination after ranking=5000',
        'sql': (
            'EXPLAIN ANALYZE SELECT ur.user_id, ur.ranking, '
            'ur.problems_solved_count, ur.score, ur.username, ur.name, '
            'ur.country_id, ur.timestamp, '
            'IFNULL(ur.classname, "user-rank-unranked") AS classname '
            'FROM User_Rank ur '
            'WHERE ur.ranking IS NOT NULL AND ur.ranking > 5000 '
            'ORDER BY ur.ranking ASC LIMIT 100'
        ),
    },
    {
        'id': 'rank_count',
        'endpoint': '/rank/',
        'description': 'User_Rank COUNT(*) used for pager totals',
        'sql': (
            'EXPLAIN ANALYZE SELECT COUNT(1) FROM User_Rank ur '
            'WHERE ur.ranking IS NOT NULL'
        ),
    },
    {
        'id': 'rank_country_filter',
        'endpoint': '/rank/?filter=country',
        'description': 'User_Rank filtered by country_id with ranking order',
        'sql': (
            'EXPLAIN ANALYZE SELECT ur.user_id, ur.ranking, ur.username '
            'FROM User_Rank ur '
            'WHERE ur.ranking IS NOT NULL AND ur.country_id = %s '
            'ORDER BY ur.ranking ASC LIMIT 0, 100'
        ),
        'params': ['mx'],
    },
    {
        'id': 'collection_anonymous_quality',
        'endpoint': '/problem/collection/',
        'description': (
            'Anonymous public quality-seal problems ordered by problem_id'
        ),
        'sql': (
            'EXPLAIN ANALYZE SELECT p.problem_id, p.alias, p.title, '
            'p.quality, p.difficulty, p.quality_seal, p.visibility, '
            'p.accepted, p.submissions '
            'FROM Problems p '
            'WHERE p.visibility >= 1 AND p.quality_seal = 1 '
            'ORDER BY p.problem_id DESC LIMIT 0, 100'
        ),
    },
    {
        'id': 'collection_anonymous_quality_count',
        'endpoint': '/problem/collection/',
        'description': 'COUNT(*) for anonymous quality-seal listing',
        'sql': (
            'EXPLAIN ANALYZE SELECT COUNT(*) FROM Problems p '
            'WHERE p.visibility >= 1 AND p.quality_seal = 1'
        ),
    },
    {
        'id': 'collection_level_join',
        'endpoint': '/problem/collection/{level}/',
        'description': 'Collection filtered by level tag + quality seal',
        'sql': (
            'EXPLAIN ANALYZE SELECT p.problem_id, p.alias, p.title '
            'FROM Problems p '
            'INNER JOIN Problems_Tags pt ON p.problem_id = pt.problem_id '
            'INNER JOIN Tags t ON t.tag_id = pt.tag_id '
            'WHERE t.name = %s AND p.visibility >= 1 AND p.quality_seal = 1 '
            'ORDER BY p.problem_id DESC LIMIT 0, 100'
        ),
        'params': ['problemLevelBasicIntroductionToProgramming'],
    },
    {
        'id': 'collection_keyset',
        'endpoint': '/problem/collection/',
        'description': 'Keyset pagination on problem_id for quality seal',
        'sql': (
            'EXPLAIN ANALYZE SELECT p.problem_id, p.alias, p.title '
            'FROM Problems p '
            'WHERE p.visibility >= 1 AND p.quality_seal = 1 '
            'AND p.problem_id < %s '
            'ORDER BY p.problem_id DESC LIMIT 100'
        ),
        'params': [1000000],
    },
    {
        'id': 'collection_solved_exists',
        'endpoint': '/problem/collection/?solved_status=solved',
        'description': 'solvedStatus EXISTS against Submissions',
        'sql': (
            'EXPLAIN ANALYZE SELECT p.problem_id, p.alias '
            'FROM Problems p '
            'WHERE p.visibility >= 1 AND EXISTS ('
            '  SELECT 1 FROM Submissions ss '
            '  WHERE ss.problem_id = p.problem_id '
            '    AND ss.identity_id = %s '
            '    AND ss.verdict = \'AC\' AND ss.type = \'normal\''
            ') '
            'ORDER BY p.problem_id DESC LIMIT 0, 100'
        ),
        'params': [1],
    },
    {
        'id': 'collection_languages_find_in_set',
        'endpoint': '/problem/list/?programming_languages=cpp17-gcc',
        'description': (
            'Legacy FIND_IN_SET language filter on Problems.languages'
        ),
        'sql': (
            'EXPLAIN ANALYZE SELECT p.problem_id, p.alias '
            'FROM Problems p '
            'WHERE p.visibility >= 1 '
            'AND FIND_IN_SET(%s, p.languages) > 0 '
            'ORDER BY p.problem_id DESC LIMIT 0, 100'
        ),
        'params': ['cpp17-gcc'],
    },
    {
        'id': 'collection_languages_csv_membership',
        'endpoint': '/problem/list/?programming_languages=cpp17-gcc',
        'description': (
            'CSV membership language filter '
            '(CONCAT/LIKE) used by Problems::languageMembershipClause'
        ),
        'sql': (
            'EXPLAIN ANALYZE SELECT p.problem_id, p.alias '
            'FROM Problems p '
            'WHERE p.visibility >= 1 '
            'AND CONCAT(\',\', p.languages, \',\') '
            'LIKE CONCAT(\'%,\', %s, \',%\') '
            'ORDER BY p.problem_id DESC LIMIT 0, 100'
        ),
        'params': ['cpp17-gcc'],
    },
]


CRITICAL_QUERY_IDS = [
    'rank_offset_deep',
    'rank_keyset',
    'collection_anonymous_quality',
    'collection_level_join',
    'collection_solved_exists',
]


@dataclass
class QueryResult:
    '''Outcome of one EXPLAIN ANALYZE run.'''

    id: str
    endpoint: str
    description: str
    ok: bool
    explain: str
    error: Optional[str] = None


def _connect(args: argparse.Namespace) -> Any:
    if mysql_connector is None:
        raise RuntimeError(
            'mysql-connector-python is required. '
            'Install with: pip install mysql-connector-python'
        )
    return mysql_connector.connect(
        host=args.host,
        port=args.port,
        user=args.user,
        password=args.password,
        database=args.database,
    )


def _run_explain(
    cursor: Any,
    query: Dict[str, Any],
) -> QueryResult:
    sql = query['sql']
    params: Sequence[Any] = query.get('params') or []
    try:
        cursor.execute(sql, params)
        rows = cursor.fetchall()
        # EXPLAIN ANALYZE returns one or more rows with a text plan.
        if rows and isinstance(rows[0], dict):
            explain = '\n'.join(str(next(iter(row.values()))) for row in rows)
        else:
            explain = '\n'.join(str(row[0]) if row else '' for row in rows)
        return QueryResult(
            id=query['id'],
            endpoint=query['endpoint'],
            description=query['description'],
            ok=True,
            explain=explain,
            error=None,
        )
    except Exception as exc:  # pylint: disable=broad-except
        return QueryResult(
            id=query['id'],
            endpoint=query['endpoint'],
            description=query['description'],
            ok=False,
            explain='',
            error=str(exc),
        )


def run_baseline(args: argparse.Namespace) -> List[QueryResult]:
    '''Execute all listing baseline EXPLAIN ANALYZE queries.'''
    conn = _connect(args)
    results: List[QueryResult] = []
    try:
        cursor = conn.cursor(dictionary=True)
        for query in QUERIES:
            if query.get('skip'):
                results.append(
                    QueryResult(
                        id=query['id'],
                        endpoint=query['endpoint'],
                        description=query['description'],
                        ok=True,
                        explain=f"SKIPPED: {query.get('skip_reason', '')}",
                        error=None,
                    )
                )
                continue
            results.append(_run_explain(cursor, query))
        cursor.close()
    finally:
        conn.close()
    return results


def print_report(results: List[QueryResult]) -> None:
    '''Print a human-readable baseline report.'''
    print('=== Listing query baseline (EXPLAIN ANALYZE) ===')
    for result in results:
        status = 'OK' if result.ok else 'ERROR'
        print(f'\n[{status}] {result.id} ({result.endpoint})')
        print(f'  {result.description}')
        if result.error:
            print(f'  error: {result.error}')
        else:
            for line in result.explain.splitlines()[:12]:
                print(f'  {line}')
            extra_lines = result.explain.count('\n') + 1 - 12
            if extra_lines > 0:
                print(f'  ... ({extra_lines} more lines)')


def parse_args(argv: Optional[Sequence[str]] = None) -> argparse.Namespace:
    '''CLI arguments.'''
    parser = argparse.ArgumentParser(
        description=__doc__,
        formatter_class=argparse.RawDescriptionHelpFormatter,
    )
    parser.add_argument(
        '--host',
        default=os.getenv('OMEGAUP_DB_HOST', '127.0.0.1'),
    )
    parser.add_argument(
        '--port',
        type=int,
        default=int(os.getenv('OMEGAUP_DB_PORT', '13306')),
    )
    parser.add_argument(
        '--user',
        default=os.getenv('OMEGAUP_DB_USER', 'omegaup'),
    )
    parser.add_argument(
        '--password',
        default=os.getenv('OMEGAUP_DB_PASSWORD', 'omegaup'),
    )
    parser.add_argument(
        '--database',
        default=os.getenv('OMEGAUP_DB_NAME', 'omegaup'),
    )
    parser.add_argument(
        '--json-out',
        default=None,
        help='Optional path to write JSON results',
    )
    parser.add_argument(
        '--list-only',
        action='store_true',
        help='Print query catalog without connecting to MySQL',
    )
    return parser.parse_args(argv)


def main(argv: Optional[Sequence[str]] = None) -> int:
    '''Entry point.'''
    args = parse_args(argv)
    if args.list_only:
        for query in QUERIES:
            marker = (
                'CRITICAL' if query['id'] in CRITICAL_QUERY_IDS else 'info'
            )
            print(f"{marker}\t{query['id']}\t{query['endpoint']}")
        return 0

    results = run_baseline(args)
    print_report(results)
    if args.json_out:
        with open(args.json_out, 'w', encoding='utf-8') as handle:
            json.dump([asdict(r) for r in results], handle, indent=2)
            handle.write('\n')
        print(f'\nWrote {args.json_out}')

    failures = [r for r in results if not r.ok]
    return 1 if failures else 0


if __name__ == '__main__':
    sys.exit(main())
