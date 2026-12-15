#!/usr/bin/env python3
#  this script checks the MySQL log to identify inefficient
#  queries that might cause trouble in highly demanding conditions,
#  inefficient queries are determined by having an 'ALL' on the query type
'''Looking for inefficient queries in the MySQL log.'''
import logging
import sys
import os
import csv
from typing import (
    Any,
    Dict,
    Iterable,
    List,
    NamedTuple,
    Optional,
    Set,
    Tuple,
    TypedDict,
)
import configparser
import re
import mysql.connector
import yaml
from mysql.connector import Error  # type: ignore
from tqdm import tqdm  # type: ignore


ALLOWLIST_VERSION = 1
ALLOWLIST_ENTRY_FIELDS = {
    'normalized_query',
    'table',
    'issue',
    'reason',
}
DEFAULT_ALLOWLIST_PATH = os.path.join(
    os.path.dirname(__file__),
    'inefficient_queries_allowlist.yml',
)


class AllowlistValidationError(ValueError):
    '''Raised when the inefficient queries allowlist is not valid.'''


class KnownQuery(TypedDict):
    '''Validated entry from the inefficient queries allowlist.'''

    normalized_query: str
    table: str
    issue: int
    reason: str


InefficientQueryResult = TypedDict(
    'InefficientQueryResult',
    {
        'Query ID': str,
        'Query': str,
        'Normalized Query': str,
        'Query Family': str,
        'Table': str,
        'Type': str,
        'Key': str,
        'Possible Keys': str,
        'Extra': str,
    },
    total=False,
)


class AllowlistComparison(NamedTuple):
    '''Results grouped by their relationship with the allowlist.'''

    known_results: List[InefficientQueryResult]
    new_results: List[InefficientQueryResult]
    not_detected_entries: List[KnownQuery]


def normalize_query(query: str) -> str:
    '''
    Return a normalized version of the query for grouping and printing.

    Replaces:
    - numbers with '?'
    - single-quoted and double-quoted strings with '?'
    - consecutive whitespace with a single space
    '''
    query = re.sub(r'\b\d+\b', '?', query)
    query = re.sub(r"'[^']*'", '?', query)
    query = re.sub(r'"[^"]*"', '?', query)
    query = re.sub(r'\s+', ' ', query)
    return query.strip()


def build_query_family(normalized_query: str) -> str:
    '''Return a broader representation used only to group CSV rows.'''
    return re.sub(
        r'\bIN\s*\(\s*\?(?:\s*,\s*\?)*\s*\)',
        'IN (?)',
        normalized_query,
        flags=re.IGNORECASE,
    )


def _get_non_empty_string(
    entry: Dict[str, Any],
    field: str,
    entry_number: int,
) -> str:
    '''Return a required string field from an allowlist entry.'''
    value = entry.get(field)
    if not isinstance(value, str) or not value.strip():
        raise AllowlistValidationError(
            f'Allowlist entry {entry_number} field "{field}" must be '
            'a non-empty string.'
        )
    if value != value.strip():
        raise AllowlistValidationError(
            f'Allowlist entry {entry_number} field "{field}" must not '
            'have leading or trailing whitespace.'
        )
    return value


def load_allowlist(path: str) -> List[KnownQuery]:
    '''Load and validate the inefficient queries allowlist.'''
    try:
        with open(path, 'r', encoding='utf-8') as allowlist_file:
            data = yaml.safe_load(allowlist_file)
    except FileNotFoundError as exc:
        raise FileNotFoundError(
            f'Allowlist file not found: {path}'
        ) from exc
    except yaml.YAMLError as exc:
        raise AllowlistValidationError(
            f'Invalid YAML in allowlist {path}: {exc}'
        ) from exc

    if not isinstance(data, dict):
        raise AllowlistValidationError(
            'Allowlist must be a mapping with "version" and "entries".'
        )

    expected_top_level_fields = {'version', 'entries'}
    if set(data) != expected_top_level_fields:
        raise AllowlistValidationError(
            'Allowlist must contain exactly the fields "version" and '
            '"entries".'
        )

    version = data['version']
    if (
        not isinstance(version, int)
        or isinstance(version, bool)
        or version != ALLOWLIST_VERSION
    ):
        raise AllowlistValidationError(
            f'Allowlist version must be {ALLOWLIST_VERSION}.'
        )

    entries = data['entries']
    if not isinstance(entries, list):
        raise AllowlistValidationError(
            'Allowlist field "entries" must be a list.'
        )

    validated_entries: List[KnownQuery] = []
    seen: Set[Tuple[str, str]] = set()
    for entry_number, entry in enumerate(entries, start=1):
        if not isinstance(entry, dict):
            raise AllowlistValidationError(
                f'Allowlist entry {entry_number} must be a mapping.'
            )
        if set(entry) != ALLOWLIST_ENTRY_FIELDS:
            raise AllowlistValidationError(
                f'Allowlist entry {entry_number} must contain exactly: '
                'normalized_query, table, issue, reason.'
            )

        normalized_query = _get_non_empty_string(
            entry,
            'normalized_query',
            entry_number,
        )
        if normalize_query(normalized_query) != normalized_query:
            raise AllowlistValidationError(
                f'Allowlist entry {entry_number} field '
                '"normalized_query" must already be normalized.'
            )

        table = _get_non_empty_string(entry, 'table', entry_number)
        reason = _get_non_empty_string(entry, 'reason', entry_number)

        issue = entry['issue']
        if (
            not isinstance(issue, int)
            or isinstance(issue, bool)
            or issue <= 0
        ):
            raise AllowlistValidationError(
                f'Allowlist entry {entry_number} field "issue" must be '
                'a positive integer.'
            )

        identity = (normalized_query, table)
        if identity in seen:
            raise AllowlistValidationError(
                f'Allowlist entry {entry_number} duplicates the identity '
                f'{identity}.'
            )
        seen.add(identity)
        validated_entries.append(KnownQuery(
            normalized_query=normalized_query,
            table=table,
            issue=issue,
            reason=reason,
        ))

    return validated_entries


def build_inefficiency_key(
    result: InefficientQueryResult,
) -> Tuple[str, str]:
    '''Return the stable identity of an inefficient EXPLAIN row.'''
    return (result['Normalized Query'], result['Table'])


def compare_results_with_allowlist(
    results: Iterable[InefficientQueryResult],
    allowlist: Iterable[KnownQuery],
) -> AllowlistComparison:
    '''Group detected results according to their allowlist status.'''
    allowlist_entries = list(allowlist)
    allowlist_by_key = {
        (entry['normalized_query'], entry['table']): entry
        for entry in allowlist_entries
    }
    detected_keys: Set[Tuple[str, str]] = set()
    known_results: List[InefficientQueryResult] = []
    new_results: List[InefficientQueryResult] = []

    for result in results:
        key = build_inefficiency_key(result)
        detected_keys.add(key)
        if key in allowlist_by_key:
            known_results.append(result)
        else:
            new_results.append(result)

    not_detected_entries = [
        entry for entry in allowlist_entries
        if (entry['normalized_query'], entry['table']) not in detected_keys
    ]
    return AllowlistComparison(
        known_results=known_results,
        new_results=new_results,
        not_detected_entries=not_detected_entries,
    )


def log_allowlist_comparison(comparison: AllowlistComparison) -> None:
    '''Log a summary and the identity of each new inefficient result.'''
    logging.warning(
        '%d known, %d new, %d allowlist entries not detected',
        len(comparison.known_results),
        len(comparison.new_results),
        len(comparison.not_detected_entries),
    )
    for result in comparison.new_results:
        logging.warning(
            'New inefficient query for table %s: %s',
            result['Table'],
            result['Normalized Query'],
        )


def get_comparison_exit_code(comparison: AllowlistComparison) -> int:
    '''
    Return the exit code for the allowlist comparison.

    Temporarily returns 0 even when new inefficiencies are detected
    to make detection non-blocking (issue #10406).
    '''
    del comparison  # Unused while non-blocking.
    return 0


def deduplicate_results(
    results: Iterable[InefficientQueryResult],
) -> List[InefficientQueryResult]:
    '''Remove duplicate query-table results while preserving their order.'''
    seen: Set[Tuple[str, str]] = set()
    deduplicated: List[InefficientQueryResult] = []
    for result in results:
        key = build_inefficiency_key(result)
        if key in seen:
            continue
        seen.add(key)
        deduplicated.append(result)
    return deduplicated


def sort_results_for_csv(
    results: Iterable[InefficientQueryResult],
) -> List[InefficientQueryResult]:
    '''Sort results so similar query families are adjacent in the CSV.'''
    return sorted(
        results,
        key=lambda result: (
            result['Query Family'],
            result['Normalized Query'],
            result['Table'],
            int(result['Query ID']),
        ),
    )


def create_connection(
    host_name: str,
    port: int,
    user_name: str,
    user_password: str,
    db_name: str
) -> Optional[mysql.connector.MySQLConnection]:
    """
    Open a MySQL Connection
    """
    defaults: Dict[str, str] = {}
    config_file = os.getenv('OMEGAUP_MYSQL_CONFIG_FILE')
    if not config_file:
        config_file = os.path.join(os.path.expanduser('~'), '.my.cnf')
    if os.path.isfile(config_file):
        parser = configparser.ConfigParser()
        parser.read(config_file)
        if parser.has_section('client'):
            defaults = dict(parser['client'])

    host = os.getenv(
        'OMEGAUP_MYSQL_HOST',
        os.getenv('MYSQL_HOST', defaults.get('host', host_name)),
    )
    port = int(
        os.getenv(
            'OMEGAUP_MYSQL_PORT',
            os.getenv('MYSQL_TCP_PORT', defaults.get('port', port)),
        )
    )
    user = os.getenv('OMEGAUP_MYSQL_USER', defaults.get('user', user_name))
    db = os.getenv(
        'OMEGAUP_MYSQL_DB',
        os.getenv('MYSQL_DATABASE', db_name),
    )
    pw_env = os.getenv(
        'OMEGAUP_MYSQL_PASSWORD',
        os.getenv(
            'MYSQL_ROOT_PASSWORD',
            defaults.get('password', user_password)
        ),
    )

    try:
        conn = mysql.connector.connect(
            host=host,
            port=port,
            user=user,
            password=pw_env,
            database=db,
        )
        return conn
    except Error as e:
        logging.error("The error '%s' occurred", e)
        return None


def get_queries_from_general_log(
    connection: mysql.connector.MySQLConnection
) -> List[str]:
    '''
    Fetch SELECT/UPDATE/DELETE statements from log
    '''
    cursor = connection.cursor()
    try:
        cursor.execute("""
            SELECT CONVERT(argument USING utf8) AS logs
            FROM mysql.general_log
            WHERE argument IS NOT NULL
            AND (
                argument LIKE "SELECT%" OR
                argument LIKE "UPDATE%" OR
                argument LIKE "DELETE%"
                )
        """)
        rows = cursor.fetchall()
        return [r[0] for r in rows]
    except Error as e:
        logging.error("The error '%s' occurred", e)
        return []
    finally:
        cursor.close()


def explain_queries(
    connection: mysql.connector.MySQLConnection,
    queries: Iterable[Tuple[Any, ...]]
) -> List[InefficientQueryResult]:
    """
    Run EXPLAIN once per unique normalized query and detect inefficiencies.

    Marks a query inefficient if any EXPLAIN row meets:
    - type == 'ALL'  OR  key is NULL/empty

    Excludes small/irrelevant tables:
    - Languages, Roles, Groups_, Tags, Countries, general_log, urc
    """
    results: List[InefficientQueryResult] = []
    cursor = connection.cursor()
    query_id_map: Dict[str, int] = {}
    seen_normalized: Set[str] = set()

    queries_list = list(queries)
    progress_bar = tqdm(
        total=len(queries_list),
        desc="Processing queries",
        unit="query",
        mininterval=0.5,
    )
    try:
        for query in queries_list:
            query_text = query[0]
            normalized_query = normalize_query(query_text)
            if normalized_query in seen_normalized:
                progress_bar.update(1)
                continue
            seen_normalized.add(normalized_query)

            if query_text not in query_id_map:
                query_id_map[query_text] = len(query_id_map) + 1

            try:
                cursor.execute(f"EXPLAIN {query_text}")
                explain_result = cursor.fetchall()

                desc = cursor.description  # type: ignore[attr-defined]
                column_names = [i[0] for i in desc]
                type_idx = column_names.index('type')
                table_idx = column_names.index('table')
                extra_idx = column_names.index('Extra')
                key_idx = (
                    column_names.index('key')
                    if 'key' in column_names else None
                )
                possible_keys_idx = (
                    column_names.index('possible_keys')
                    if 'possible_keys' in column_names else None
                )

                check_extra = [
                    'no matching row in const table',
                    'Using index',
                ]
                exclude = [
                    'Languages',
                    'general_log',
                    'Roles',
                    'Groups_',
                    'Tags',
                    'Countries',
                    'urc',
                ]

                for row in explain_result:
                    extra_val = str(row[extra_idx])
                    if extra_val in check_extra:
                        continue

                    table_name = str(row[table_idx]) if row[table_idx] else ''
                    if (
                        not table_name
                        or '<union' in table_name
                        or '<derived' in table_name
                        or table_name in exclude
                        or table_name.startswith('full_')
                    ):
                        continue

                    if (
                        query_text.startswith('DELETE ')
                        and ' WHERE ' not in query_text
                    ):
                        continue

                    is_all = (row[type_idx] == 'ALL')
                    key_val = row[key_idx] if key_idx is not None else None
                    key_is_null = (
                        key_val is None or str(key_val).strip() == ''
                    )
                    if not (is_all or key_is_null):
                        continue

                    results.append({
                        "Query ID": str(query_id_map[query_text]),
                        "Query": query_text,
                        "Normalized Query": normalized_query,
                        "Query Family": build_query_family(normalized_query),
                        "Table": table_name,
                        "Type": str(row[type_idx]),
                        "Key": "" if key_val is None else str(key_val),
                        "Possible Keys": (
                            "" if possible_keys_idx is None
                            else str(row[possible_keys_idx])
                        ),
                        "Extra": extra_val,
                    })
            except Error as e:
                logging.error("Failed to explain query: %s", query_text)
                logging.error("Error: %s", e)

            progress_bar.update(1)

    finally:
        cursor.close()
        progress_bar.close()

    logging.warning(
        '%d unique normalized queries explained out of %d logged queries',
        len(seen_normalized),
        len(queries_list),
    )

    return deduplicate_results(results)


def save_to_csv(results: List[InefficientQueryResult]) -> Optional[str]:
    """
    Save results to stuff/inefficient_queries.csv (UTF-8).
    Returns the file path on success, None on error.
    """
    try:
        os.makedirs("stuff", exist_ok=True)
        path = "stuff/inefficient_queries.csv"
        fieldnames = [
            "Query ID",
            "Query",
            "Normalized Query",
            "Query Family",
            "Table",
            "Type",
            "Key",
            "Possible Keys",
            "Extra",
        ]
        with open(path, "w", newline="", encoding="utf-8") as f:
            writer = csv.DictWriter(f, fieldnames=fieldnames)
            writer.writeheader()
            writer.writerows(sort_results_for_csv(results))
        return path
    except OSError as exc:
        logging.error("Failed to save CSV: %s", exc)
        return None


def _main() -> None:
    """
    Main function to handle the logic.
    """
    try:
        allowlist = load_allowlist(DEFAULT_ALLOWLIST_PATH)
    except (OSError, AllowlistValidationError) as exc:
        logging.error('Failed to load allowlist: %s', exc)
        sys.exit(1)

    connection = create_connection(
        host_name="mysql",
        port=13306,
        user_name="root",
        user_password="",
        db_name="omegaup-test",
    )
    if connection is None:
        logging.error("Could not connect to MySQL")
        sys.exit(1)

    try:
        queries_raw = get_queries_from_general_log(connection)
        if not queries_raw:
            logging.warning("No queries found in the general log")
            sys.exit(0)

        queries_list = [(q,) for q in queries_raw]
        rows = explain_queries(connection, queries_list)

        if rows:
            saved = save_to_csv(rows)
            if saved is None:
                logging.error(
                    "%d inefficient query-table pairs; failed to save CSV",
                    len(rows)
                )
                sys.exit(1)
            logging.warning(
                "%d inefficient query-table pairs; saved to %s",
                len(rows),
                saved
            )
        else:
            logging.warning("0 inefficient queries")

        comparison = compare_results_with_allowlist(rows, allowlist)
        log_allowlist_comparison(comparison)

        sys.exit(get_comparison_exit_code(comparison))
    finally:
        connection.close()


if __name__ == '__main__':
    _main()
