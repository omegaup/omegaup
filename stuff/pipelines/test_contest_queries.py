#!/usr/bin/env python3

'''test database.contest module.'''

import datetime
import os
import random
import string
import sys
import time
from unittest import mock

import omegaup.api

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
