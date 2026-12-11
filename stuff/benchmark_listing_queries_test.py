#!/usr/bin/env python3
'''Unit tests for listing baseline query catalog.'''
from __future__ import annotations

import os
from typing import Any, Dict, Set

import yaml

from benchmark_listing_queries import (
    CRITICAL_QUERY_IDS,
    QUERIES,
    main,
    parse_args,
)

GUARDRAILS_PATH = os.path.join(
    os.path.dirname(__file__),
    'listing_queries_guardrails.yml',
)


def test_critical_queries_are_present() -> None:
    '''Guardrail: critical listing queries stay in the catalog.'''
    ids = {query['id'] for query in QUERIES}
    assert set(CRITICAL_QUERY_IDS).issubset(ids)


def test_queries_have_explain_analyze() -> None:
    '''Every runnable query uses EXPLAIN ANALYZE.'''
    for query in QUERIES:
        if query.get('skip'):
            continue
        assert query['sql'].lstrip().upper().startswith('EXPLAIN ANALYZE')


def test_list_only_exits_zero() -> None:
    '''--list-only does not require a database connection.'''
    assert main(['--list-only']) == 0


def test_parse_args_defaults() -> None:
    '''Defaults point at the local dockerized MySQL.'''
    args = parse_args([])
    assert args.host
    assert args.database == 'omegaup'


def test_guardrails_yaml_matches_critical_ids() -> None:
    '''YAML guardrails stay in sync with the Python CRITICAL_QUERY_IDS.'''
    with open(GUARDRAILS_PATH, encoding='utf-8') as handle:
        payload: Dict[str, Any] = yaml.safe_load(handle)

    yaml_ids: Set[str] = set()
    for endpoint in payload['endpoints']:
        yaml_ids.update(endpoint['critical_query_ids'])

    assert yaml_ids == set(CRITICAL_QUERY_IDS)
    assert payload['version'] == 1
    assert payload['checks']
