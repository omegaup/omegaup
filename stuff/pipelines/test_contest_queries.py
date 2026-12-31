#!/usr/bin/env python3

'''test database.contest module.'''

import datetime
import os
import random
import sqlite3
import string
import sys
import time
from typing import Any, Sequence
from unittest import mock

import omegaup.api
import pytest

import test_credentials
import database.contest
import test_constants


sys.path.insert(
    0,
    os.path.join(
        os.path.dirname(os.path.dirname(os.path.realpath(__file__))), "."))
import lib.db   # pylint: disable=wrong-import-position


def test_get_contests_information() -> None:
    '''Test get contest contestants'''

    client = omegaup.api.Client(api_token=test_constants.API_TOKEN,
                                url=test_constants.OMEGAUP_API_ENDPOINT)
    current_time = datetime.datetime.now()
    past_time = current_time - datetime.timedelta(hours=5)
    alias = ''.join(random.choices(string.digits, k=8))
    client.contest.create(
        title=alias,
        alias=alias,
        description='Test contest',
        start_time=time.mktime(past_time.timetuple()),
        finish_time=time.mktime(current_time.timetuple()),
        window_length=0,
        scoreboard=100,
        points_decay_factor=0,
        score_mode='partial',
        submissions_gap=1200,
        penalty=0,
        feedback='detailed',
        penalty_type='contest_start',
        languages='py2,py3',
        penalty_calc_policy='sum',
        admission_mode='private',
        show_scoreboard_after=True,
    )

    dbconn = lib.db.connect(
        lib.db.DatabaseConnectionArguments(
            user=test_credentials.MYSQL_USER,
            password=test_credentials.MYSQL_PASSWORD,
            host=test_credentials.MYSQL_HOST,
            database=test_credentials.MYSQL_DATABASE,
            port=test_credentials.MYSQL_PORT,
            mysql_config_file=lib.db.default_config_file_path() or ''
        )
    )

    with dbconn.cursor(buffered=True, dictionary=True) as cur:
        contests = database.contest.get_contests(
            cur=cur,
            date_lower_limit=test_constants.DATE_LOWER_LIMIT,
            date_upper_limit=test_constants.DATE_UPPER_LIMIT,
            certificates=[],
            client=client,
        )

        assert alias in [contest.alias for contest in contests]


def test_get_contests_excludes_unfinished_contests() -> None:
    '''A contest that ends later today is not returned yet.'''
    now = datetime.datetime(2024, 5, 10, 12, 0, 0)
    conn = sqlite3.connect(':memory:')
    conn.row_factory = sqlite3.Row
    conn.create_function('NOW', 0, lambda: str(now))
    conn.executescript('''
        CREATE TABLE Problemsets (problemset_id, scoreboard_url);
        CREATE TABLE Contests (
            contest_id, problemset_id, alias, certificate_cutoff,
            finish_time, certificates_status);
        CREATE TABLE Problemset_Identities (problemset_id, end_time);
        INSERT INTO Problemsets VALUES
            (1, 'url-1'), (2, 'url-2'), (3, 'url-3');
        INSERT INTO Contests VALUES
            (1, 1, 'finished', 3, '2024-05-10 11:00:00', 'uninitiated'),
            (2, 2, 'running', 3, '2024-05-10 13:00:00', 'uninitiated'),
            (3, 3, 'extended', 3, '2024-05-10 11:00:00', 'uninitiated');
        INSERT INTO Problemset_Identities VALUES
            (3, '2024-05-10 13:00:00');
    ''')

    def execute(query: str, params: Sequence[Any]) -> None:
        '''Runs the MySQL query in SQLite.'''
        rows = conn.execute(
            query.replace('%s', '?'), [str(param) for param in params])
        mock_cur.__iter__.return_value = iter(rows.fetchall())

    mock_cur = mock.MagicMock()
    mock_cur.execute.side_effect = execute
    client = mock.MagicMock()
    client.contest.scoreboard.return_value.ranking = []

    contests = database.contest.get_contests(
        cur=mock_cur,
        date_lower_limit=datetime.datetime(2005, 1, 1),
        date_upper_limit=now,
        certificates=[],
        client=client,
    )
    conn.close()

    assert [contest.alias for contest in contests] == ['finished']
    client.contest.scoreboard.assert_called_once_with(
        contest_alias='finished', token='url-1')


def test_get_contests_propagates_errors_without_accumulator() -> None:
    '''A scoreboard failure is never silenced if nobody collects it.'''
    mock_cur = mock.MagicMock()
    mock_cur.__iter__.return_value = iter([{
        'certificate_cutoff': 3,
        'contest_id': 1,
        'alias': 'contest-1',
        'scoreboard_url': 'url-1',
    }])
    client = mock.MagicMock()
    client.contest.scoreboard.side_effect = RuntimeError('unavailable')

    with pytest.raises(RuntimeError):
        database.contest.get_contests(
            cur=mock_cur,
            date_lower_limit=datetime.datetime(2005, 1, 1),
            date_upper_limit=datetime.datetime(2024, 5, 10),
            certificates=[],
            client=client,
        )


def test_get_users_ids_empty() -> None:
    '''Test get_users_ids returns empty dict for empty usernames list.'''
    mock_cur = mock.MagicMock()
    result = database.contest.get_users_ids(mock_cur, [])
    assert result == {}
    mock_cur.execute.assert_not_called()


def test_get_users_ids_handles_none_and_missing() -> None:
    '''Test get_users_ids handles None user_id and missing usernames.'''
    mock_cur = mock.MagicMock()
    mock_cur.fetchall.return_value = [
        {'username': 'user1', 'user_id': 101},
        {'username': 'team1', 'user_id': None},
    ]
    usernames = ['user1', 'team1', 'missing_user']

    result = database.contest.get_users_ids(mock_cur, usernames)

    assert result == {
        'user1': 101,
        'team1': None,
        'missing_user': None,
    }
    mock_cur.execute.assert_called_once()
    query_arg, params_arg = mock_cur.execute.call_args[0]
    assert 'Identities' in query_arg
    assert params_arg == ('user1', 'team1', 'missing_user')
