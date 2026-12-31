#!/usr/bin/python3

'''test contest_callback module.'''

import datetime
import json
import os
import random
import string
import sys
import time

from typing import Any, List
from unittest import mock
from mysql.connector import errorcode, errors
import omegaup.api
import pytest
import pytest_mock

import database.contest
import contest_callback
import rabbitmq_client
import test_credentials
import rabbitmq_connection
import test_constants


sys.path.insert(
    0,
    os.path.join(
        os.path.dirname(os.path.dirname(os.path.realpath(__file__))), "."))
import lib.db   # pylint: disable=wrong-import-position


def test_insert_contest_certificate() -> None:
    '''Test get contest contestants'''

    client = omegaup.api.Client(api_token=test_constants.API_TOKEN,
                                url=test_constants.OMEGAUP_API_ENDPOINT)
    current_time = datetime.datetime.now()
    future_time = current_time + datetime.timedelta(hours=5)
    alias = ''.join(random.choices(string.digits, k=8))

    # Creating a contest and then adding some users
    client.contest.create(
        title=alias,
        alias=alias,
        description='Test contest',
        start_time=time.mktime(current_time.timetuple()),
        finish_time=time.mktime(future_time.timetuple()),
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

    usernames: List[str] = []
    for number in range(5):
        user = f'test_user_{number}'
        client.contest.addUser(contest_alias=alias, usernameOrEmail=user)
        usernames.append(user)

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
        cur.execute(
            '''
            SELECT
                c.contest_id,
                p.scoreboard_url
            FROM
                Contests c
            INNER JOIN
                Problemsets p
            ON
                p.problemset_id = c.problemset_id
            WHERE
                alias = %s;
            ''', (alias,))
        result = cur.fetchone()
    contest_id = result['contest_id']
    scoreboard_url = result['scoreboard_url']
    ranking = []
    scoreboard = client.contest.scoreboard(
        contest_alias=alias,
        token=scoreboard_url)
    for position in scoreboard.ranking:
        ranking.append(database.contest.Ranking(
            username=position.username,
            place=f'{position.place}')._asdict())
    with rabbitmq_connection.connect(
            username=test_credentials.OMEGAUP_USERNAME,
            password=test_credentials.OMEGAUP_PASSWORD,
            host=test_credentials.RABBITMQ_HOST
    ) as channel:
        callback = contest_callback.ContestsCallback(dbconn=dbconn.conn)
        body = database.contest.ContestCertificate(
            contest_id=contest_id,
            # setting a default value
            certificate_cutoff=3,
            alias=alias,
            scoreboard_url=scoreboard_url,
            ranking=ranking,
        )
        callback(
            channel=channel,
            _method=None,
            _properties=None,
            body=json.dumps(body._asdict()).encode('utf-8')
        )

    with dbconn.cursor(buffered=True, dictionary=True) as cur:
        cur.execute(
            '''
            SELECT
                i.username,
                c.contest_place
            FROM
                Certificates c
            INNER JOIN
                Identities i
            ON
                i.identity_id = c.identity_id
            INNER JOIN
                Contests cs
            ON
                cs.contest_id = c.contest_id
            WHERE
                cs.alias = %s;
            ''', (alias,))
        certificates = cur.fetchall()
        assert certificates

    for certificate in certificates:
        assert certificate['username'] in usernames
        assert certificate['contest_place'] == 1


# mypy has conflict with pytest decorations
@pytest.mark.parametrize(
    'body',
    [
        b'null',
        b'[]',
        b'{}',
        b'{"alias": "x", "contest_id": 1}',
        json.dumps({
            'certificate_cutoff': 3,
            'alias': 'x',
            'scoreboard_url': 'abc',
            'contest_id': 1,
            'ranking': {},
        }).encode('utf-8'),
    ],
)  # type: ignore
def test_invalid_structure_raises_unrecoverable(body: bytes) -> None:
    '''Structurally invalid messages must raise UnrecoverableMessageError.'''
    callback = contest_callback.ContestsCallback(dbconn=None)  # type: ignore
    with pytest.raises(rabbitmq_client.UnrecoverableMessageError):
        callback(
            channel=None,  # type: ignore
            _method=None,
            _properties=None,
            body=body,
        )


def test_invalid_json_raises_unrecoverable() -> None:
    '''A non-JSON body keeps raising UnrecoverableMessageError.'''
    callback = contest_callback.ContestsCallback(dbconn=None)  # type: ignore
    with pytest.raises(rabbitmq_client.UnrecoverableMessageError):
        callback(
            channel=None,  # type: ignore
            _method=None,
            _properties=None,
            body=b'not json at all',
        )


def test_valid_structure_passes_validation() -> None:
    '''A structurally valid message passes validation without error.'''
    response: Any = {
        'certificate_cutoff': 3,
        'alias': 'x',
        'scoreboard_url': 'abc',
        'contest_id': 1,
        'ranking': [],
    }
    # pylint: disable=protected-access
    contest_callback.ContestsCallback._validate_structure(response)


def _valid_body() -> bytes:
    '''Returns a structurally valid contest message body.'''
    return json.dumps({
        'certificate_cutoff': 3,
        'alias': 'x',
        'scoreboard_url': 'abc',
        'contest_id': 1,
        'ranking': [{'username': 'user_1', 'place': '1'}],
    }).encode('utf-8')


def _marked_status(dbconn: Any) -> Any:
    '''Returns the arguments of the single status UPDATE that was executed.'''
    cur = dbconn.cursor.return_value.__enter__.return_value
    cur.execute.assert_called_once()
    return cur.execute.call_args.args[1]


@pytest.mark.parametrize(
    'error',
    [
        errors.InterfaceError(  # type: ignore[attr-defined]
            'MySQL server is unavailable'),
        errors.OperationalError(  # type: ignore[attr-defined]
            'Lost connection to MySQL server'),
        errors.InternalError(  # type: ignore[attr-defined]
            'Deadlock found', errno=1213),
        errors.DatabaseError(  # type: ignore[attr-defined]
            'Lock wait timeout', errno=1205),
        errors.DatabaseError(  # type: ignore[attr-defined]
            'MySQL server has gone away', errno=2006),
        errors.DatabaseError(  # type: ignore[attr-defined]
            'Lost connection to MySQL server', errno=2013),
        ConnectionError('connection reset'),
        TimeoutError('timed out'),
        OSError('name resolution failed'),
    ],
)  # type: ignore
def test_infrastructure_error_raises_transient(
        mocker: pytest_mock.MockerFixture,
        error: Exception
) -> None:
    '''An infrastructure failure is transient and marks retryable_error.'''
    dbconn = mocker.MagicMock()
    dbconn.ping.side_effect = error
    callback = contest_callback.ContestsCallback(dbconn=dbconn)
    with pytest.raises(rabbitmq_client.TransientMessageError):
        callback(
            channel=None,  # type: ignore
            _method=None,
            _properties=None,
            body=_valid_body(),
        )
    assert _marked_status(dbconn) == ('retryable_error', 1)


@pytest.mark.parametrize(
    'error',
    [
        errors.IntegrityError(  # type: ignore[attr-defined]
            'Cannot add or update a child row', errno=1452),
        errors.DataError(  # type: ignore[attr-defined]
            'Data too long for column', errno=1406),
        errors.ProgrammingError(  # type: ignore[attr-defined]
            'Unknown column', errno=1054),
    ],
)  # type: ignore
def test_mysql_data_error_raises_unrecoverable(
        mocker: pytest_mock.MockerFixture,
        error: Exception
) -> None:
    '''A MySQL error that is not transient is permanent, not retried.'''
    dbconn = mocker.MagicMock()
    dbconn.ping.side_effect = error
    callback = contest_callback.ContestsCallback(dbconn=dbconn)
    with pytest.raises(rabbitmq_client.UnrecoverableMessageError):
        callback(
            channel=None,  # type: ignore
            _method=None,
            _properties=None,
            body=_valid_body(),
        )
    assert _marked_status(dbconn) == ('fatal_error', 1)


@pytest.mark.parametrize(
    'error, expected',
    [
        (
            rabbitmq_client.UnrecoverableMessageError('bad data'),
            'failed permanently',
        ),
        (
            errors.InterfaceError(  # type: ignore[attr-defined]
                'MySQL server is unavailable'),
            'failed temporarily',
        ),
        (RuntimeError('unexpected'), 'unexpected error'),
    ],
)  # type: ignore
def test_error_logs_include_the_contest(
        mocker: pytest_mock.MockerFixture,
        caplog: pytest.LogCaptureFixture,
        error: Exception,
        expected: str
) -> None:
    '''Every error path logs which contest failed and the decision taken.'''
    dbconn = mocker.MagicMock()
    dbconn.ping.side_effect = error
    callback = contest_callback.ContestsCallback(dbconn=dbconn)
    with pytest.raises(
        (rabbitmq_client.TransientMessageError,
         rabbitmq_client.UnrecoverableMessageError)
    ):
        callback(
            channel=None,  # type: ignore
            _method=None,
            _properties=None,
            body=_valid_body(),
        )
    assert 'Contest 1' in caplog.text
    assert expected in caplog.text


def test_access_denied_reconnection_is_unrecoverable(
        mocker: pytest_mock.MockerFixture,
        caplog: pytest.LogCaptureFixture
) -> None:
    '''An access-denied reconnection error is not retried.'''
    error = errors.InterfaceError(  # type: ignore[attr-defined]
        'Can not reconnect to MySQL after 3 attempt(s)')
    error.__cause__ = errors.ProgrammingError(  # type: ignore[attr-defined]
        'Access denied', errno=1045)
    dbconn = mocker.MagicMock()
    dbconn.ping.side_effect = error
    callback = contest_callback.ContestsCallback(dbconn=dbconn)
    with pytest.raises(rabbitmq_client.UnrecoverableMessageError):
        callback(
            channel=None,  # type: ignore
            _method=None,
            _properties=None,
            body=_valid_body(),
        )
    assert _marked_status(dbconn) == ('fatal_error', 1)
    assert 'Contest 1' in caplog.text
    assert 'ProgrammingError' in caplog.text
    assert 'errno=1045' in caplog.text


def test_unexpected_error_raises_unrecoverable(
        mocker: pytest_mock.MockerFixture
) -> None:
    '''An unexpected exception is permanent and marks fatal_error.'''
    dbconn = mocker.MagicMock()
    dbconn.ping.side_effect = RuntimeError('unexpected')
    callback = contest_callback.ContestsCallback(dbconn=dbconn)
    with pytest.raises(rabbitmq_client.UnrecoverableMessageError):
        callback(
            channel=None,  # type: ignore
            _method=None,
            _properties=None,
            body=_valid_body(),
        )
    assert _marked_status(dbconn) == ('fatal_error', 1)


def test_error_discards_pending_changes_before_marking(
        mocker: pytest_mock.MockerFixture
) -> None:
    '''Pending changes are rolled back before the status is committed.'''
    dbconn = mocker.MagicMock()
    dbconn.ping.side_effect = RuntimeError('unexpected')
    callback = contest_callback.ContestsCallback(dbconn=dbconn)
    with pytest.raises(rabbitmq_client.UnrecoverableMessageError):
        callback(
            channel=None,  # type: ignore
            _method=None,
            _properties=None,
            body=_valid_body(),
        )
    calls = [call[0] for call in dbconn.method_calls]
    assert calls.index('rollback') < calls.index('commit')


@pytest.mark.parametrize('place', ['abc', 'None', None])  # type: ignore
def test_invalid_place_raises_unrecoverable(
        mocker: pytest_mock.MockerFixture,
        place: Any
) -> None:
    '''An invalid place is a data error and marks fatal_error.'''
    dbconn = mocker.MagicMock()
    callback = contest_callback.ContestsCallback(dbconn=dbconn)
    body = json.dumps({
        'certificate_cutoff': 3,
        'alias': 'x',
        'scoreboard_url': 'abc',
        'contest_id': 1,
        'ranking': [{'username': 'user_1', 'place': place}],
    }).encode('utf-8')
    with pytest.raises(rabbitmq_client.UnrecoverableMessageError):
        callback(
            channel=None,  # type: ignore
            _method=None,
            _properties=None,
            body=body,
        )
    assert _marked_status(dbconn) == ('fatal_error', 1)


def test_missing_username_raises_unrecoverable(
        mocker: pytest_mock.MockerFixture
) -> None:
    '''A username not found in Identities raises UnrecoverableMessageError.'''
    mocker.patch(
        'database.contest.get_users_ids',
        side_effect=KeyError('user_1'),
    )
    dbconn = mocker.MagicMock()
    dbconn.ping.return_value = None
    callback = contest_callback.ContestsCallback(dbconn=dbconn)
    with pytest.raises(rabbitmq_client.UnrecoverableMessageError):
        callback(
            channel=None,  # type: ignore
            _method=None,
            _properties=None,
            body=_valid_body(),
        )
    assert _marked_status(dbconn) == ('fatal_error', 1)


def test_build_notifications() -> None:
    '''Test building notification payloads from cert_notifications pairs.'''
    cert1 = contest_callback.Certificate(
        certificate_type='contest',
        contest_id=42,
        verification_code='CODE123456',
        contest_place=1,
        username='user1'
    )
    cert2 = contest_callback.Certificate(
        certificate_type='contest',
        contest_id=42,
        verification_code='CODE654321',
        contest_place=2,
        username='user2'
    )
    cert_notifications = [(cert1, 101), (cert2, 202)]
    # pylint: disable=protected-access
    notifications = contest_callback.ContestsCallback._build_notifications(
        cert_notifications, 'Sample Contest Title'
    )

    assert len(notifications) == 2
    assert notifications[0][0] == 101
    payload1 = json.loads(notifications[0][1])
    assert payload1['type'] == 'certificate-awarded'
    assert payload1['body']['localizationParams']['contest_title'] == (
        'Sample Contest Title'
    )
    assert payload1['body']['url'] == '/certificates/mine/#CODE123456'

    assert notifications[1][0] == 202
    payload2 = json.loads(notifications[1][1])
    assert payload2['body']['url'] == '/certificates/mine/#CODE654321'


def test_contest_callback_with_identities_without_user_id() -> None:
    '''Certificates are generated for all; notifications only for user IDs.'''
    mock_dbconn = mock.MagicMock()
    mock_cur = mock.MagicMock()
    mock_dbconn.cursor.return_value.__enter__.return_value = mock_cur

    payload = {
        'certificate_cutoff': 3,
        'alias': 'contest-alias',
        'scoreboard_url': 'http://example.com/scoreboard',
        'contest_id': 123,
        'ranking': [
            {'username': 'user_a', 'place': '1'},
            {'username': 'team_b', 'place': '2'},
            {'username': 'user_c', 'place': '3'},
        ],
    }

    with mock.patch(
        'database.contest.get_users_ids',
        return_value={'user_a': 1, 'team_b': None, 'user_c': 2}
    ), mock.patch(
        'database.contest.get_contest_title',
        return_value='Test Contest'
    ):
        callback = contest_callback.ContestsCallback(dbconn=mock_dbconn)
        callback(
            channel=mock.MagicMock(),
            _method=None,
            _properties=None,
            body=json.dumps(payload).encode('utf-8'),
        )

    # 1. Certificates inserted for all 3 contestants
    cert_calls = [
        call for call in mock_cur.executemany.call_args_list
        if 'Certificates' in call[0][0]
    ]
    assert len(cert_calls) == 1
    certs_inserted = cert_calls[0][0][1]
    assert len(certs_inserted) == 3
    inserted_usernames = [c[4] for c in certs_inserted]
    assert inserted_usernames == ['user_a', 'team_b', 'user_c']

    # 2. Notifications inserted ONLY for user_a (1) and user_c (2)
    notif_calls = [
        call for call in mock_cur.executemany.call_args_list
        if 'Notifications' in call[0][0]
    ]
    assert len(notif_calls) == 1
    notifications_inserted = notif_calls[0][0][1]
    assert len(notifications_inserted) == 2

    # 3. Notifications contain the exact verification code for each user
    notif_0 = notifications_inserted[0]
    assert notif_0[0] == 1
    user_a_code = certs_inserted[0][2]
    assert f'#{user_a_code}' in notif_0[1]

    notif_1 = notifications_inserted[1]
    assert notif_1[0] == 2
    user_c_code = certs_inserted[2][2]
    assert f'#{user_c_code}' in notif_1[1]

    # 4. Status updated and transaction committed
    mock_dbconn.commit.assert_called()


def test_contest_callback_duplicate_verification_code_retry() -> None:
    '''Test retry logic when verification code conflict occurs.'''
    mock_dbconn = mock.MagicMock()
    mock_cur = mock.MagicMock()
    mock_dbconn.cursor.return_value.__enter__.return_value = mock_cur

    payload = {
        'certificate_cutoff': 3,
        'alias': 'contest-alias',
        'scoreboard_url': 'http://example.com/scoreboard',
        'contest_id': 123,
        'ranking': [
            {'username': 'user_a', 'place': '1'},
            {'username': 'team_b', 'place': '2'},
            {'username': 'user_c', 'place': '3'},
        ],
    }

    duplicate_error = errors.IntegrityError(
        msg="Duplicate entry 'CODE_DUP' for key 'verification_code'",
        errno=errorcode.ER_DUP_ENTRY
    )
    mock_cur.executemany.side_effect = [
        duplicate_error,  # 1st attempt: Certificates fails with duplicate code
        None,             # 2nd attempt: Certificates succeeds
        None,             # 2nd attempt: Notifications succeeds
    ]

    code_sequence = [
        'CODE_A_1', 'CODE_B_1', 'CODE_C_1',  # Initial generation
        'CODE_A_2', 'CODE_B_2', 'CODE_C_2',  # Retry generation
    ]

    with mock.patch(
        'database.contest.get_users_ids',
        return_value={'user_a': 1, 'team_b': None, 'user_c': 2}
    ), mock.patch(
        'database.contest.get_contest_title',
        return_value='Test Contest'
    ), mock.patch(
        'contest_callback.generate_contest_code',
        side_effect=code_sequence
    ):
        callback = contest_callback.ContestsCallback(dbconn=mock_dbconn)
        callback(
            channel=mock.MagicMock(),
            _method=None,
            _properties=None,
            body=json.dumps(payload).encode('utf-8'),
        )

    # Assert rollback occurred once on failure
    mock_dbconn.rollback.assert_called_once()

    # Assert executemany was called 3 times total (1 failed, 2 in retry)
    assert mock_cur.executemany.call_count == 3

    # On second attempt: Certificates inserted with updated codes
    cert_retry_call = mock_cur.executemany.call_args_list[1]
    certs_inserted = cert_retry_call[0][1]
    assert len(certs_inserted) == 3
    assert certs_inserted[0][2] == 'CODE_A_2'
    assert certs_inserted[1][2] == 'CODE_B_2'
    assert certs_inserted[2][2] == 'CODE_C_2'

    # On second attempt: Notifications inserted with updated codes
    notif_retry_call = mock_cur.executemany.call_args_list[2]
    notifications_inserted = notif_retry_call[0][1]
    assert len(notifications_inserted) == 2
    assert notifications_inserted[0][0] == 1
    assert '#CODE_A_2' in notifications_inserted[0][1]
    assert notifications_inserted[1][0] == 2
    assert '#CODE_C_2' in notifications_inserted[1][1]

    mock_dbconn.commit.assert_called()


def test_contest_callback_all_identities_without_user_id() -> None:
    '''When all identities lack a user_id, no notifications are inserted.'''
    mock_dbconn = mock.MagicMock()
    mock_cur = mock.MagicMock()
    mock_dbconn.cursor.return_value.__enter__.return_value = mock_cur

    payload = {
        'certificate_cutoff': 3,
        'alias': 'contest-alias',
        'scoreboard_url': 'http://example.com/scoreboard',
        'contest_id': 123,
        'ranking': [
            {'username': 'team_x', 'place': '1'},
            {'username': 'team_y', 'place': '2'},
        ],
    }

    with mock.patch(
        'database.contest.get_users_ids',
        return_value={'team_x': None, 'team_y': None}
    ), mock.patch(
        'database.contest.get_contest_title',
        return_value='Test Contest'
    ):
        callback = contest_callback.ContestsCallback(dbconn=mock_dbconn)
        callback(
            channel=mock.MagicMock(),
            _method=None,
            _properties=None,
            body=json.dumps(payload).encode('utf-8'),
        )

    # Certificates inserted
    cert_calls = [
        call for call in mock_cur.executemany.call_args_list
        if 'Certificates' in call[0][0]
    ]
    assert len(cert_calls) == 1
    assert len(cert_calls[0][0][1]) == 2

    # Notifications was NOT called since list was empty
    notif_calls = [
        call for call in mock_cur.executemany.call_args_list
        if 'Notifications' in call[0][0]
    ]
    assert not notif_calls
    mock_dbconn.commit.assert_called()


def test_contest_callback_duplicate_skips_only_certified_users() -> None:
    '''Users without a certificate still get it when another one has it.'''
    mock_dbconn = mock.MagicMock()
    mock_cur = mock.MagicMock()
    mock_dbconn.cursor.return_value.__enter__.return_value = mock_cur
    mock_cur.fetchall.return_value = [{'username': 'user_a'}]

    payload = {
        'certificate_cutoff': 3,
        'alias': 'contest-alias',
        'scoreboard_url': 'http://example.com/scoreboard',
        'contest_id': 123,
        'ranking': [
            {'username': 'user_a', 'place': '1'},
            {'username': 'user_b', 'place': '2'},
        ],
    }

    mock_cur.executemany.side_effect = [
        errors.IntegrityError(
            msg="Duplicate entry for key 'Certificates.contest_identity_key'",
            errno=errorcode.ER_DUP_ENTRY
        ),
        None,  # 2nd attempt: Certificates succeeds
        None,  # 2nd attempt: Notifications succeeds
    ]

    with mock.patch(
        'database.contest.get_users_ids',
        return_value={'user_a': 1, 'user_b': 2}
    ), mock.patch(
        'database.contest.get_contest_title',
        return_value='Test Contest'
    ):
        callback = contest_callback.ContestsCallback(dbconn=mock_dbconn)
        callback(
            channel=mock.MagicMock(),
            _method=None,
            _properties=None,
            body=json.dumps(payload).encode('utf-8'),
        )

    mock_dbconn.rollback.assert_called_once()
    assert mock_cur.executemany.call_count == 3

    certificates = mock_cur.executemany.call_args_list[1][0][1]
    assert [cert[4] for cert in certificates] == ['user_b']

    notifications = mock_cur.executemany.call_args_list[2][0][1]
    assert [user_id for user_id, _ in notifications] == [2]
    assert f'#{certificates[0][2]}' in notifications[0][1]

    # The contest is marked as generated after storing the certificates.
    assert "'generated'" in mock_cur.execute.call_args[0][0]
    assert mock_dbconn.commit.call_count == 2


def test_contest_callback_unexplained_duplicate_is_not_retried() -> None:
    '''A duplicate without a stored certificate fails instead of looping.'''
    mock_dbconn = mock.MagicMock()
    mock_cur = mock.MagicMock()
    mock_dbconn.cursor.return_value.__enter__.return_value = mock_cur
    mock_cur.fetchall.return_value = []
    mock_cur.executemany.side_effect = errors.IntegrityError(
        msg="Duplicate entry for key 'Certificates.contest_identity_key'",
        errno=errorcode.ER_DUP_ENTRY
    )

    with mock.patch(
        'database.contest.get_users_ids',
        return_value={'user_1': 1}
    ), mock.patch(
        'database.contest.get_contest_title',
        return_value='Test Contest'
    ):
        callback = contest_callback.ContestsCallback(dbconn=mock_dbconn)
        with pytest.raises(rabbitmq_client.UnrecoverableMessageError):
            callback(
                channel=mock.MagicMock(),
                _method=None,
                _properties=None,
                body=_valid_body(),
            )

    assert mock_cur.executemany.call_count == 1
    assert mock_cur.execute.call_args[0][1] == ('fatal_error', 1)


def test_contest_callback_all_certificates_already_exist() -> None:
    '''Nothing is inserted again when every user has a certificate.'''
    mock_dbconn = mock.MagicMock()
    mock_cur = mock.MagicMock()
    mock_dbconn.cursor.return_value.__enter__.return_value = mock_cur
    mock_cur.fetchall.return_value = [{'username': 'user_a'}]

    payload = {
        'certificate_cutoff': 3,
        'alias': 'contest-alias',
        'scoreboard_url': 'http://example.com/scoreboard',
        'contest_id': 123,
        'ranking': [
            {'username': 'user_a', 'place': '1'},
        ],
    }

    duplicate_identity_error = errors.IntegrityError(
        msg="Duplicate entry for key 'Certificates.contest_identity_key'",
        errno=errorcode.ER_DUP_ENTRY
    )
    mock_cur.executemany.side_effect = duplicate_identity_error

    with mock.patch(
        'database.contest.get_users_ids',
        return_value={'user_a': 1}
    ), mock.patch(
        'database.contest.get_contest_title',
        return_value='Test Contest'
    ):
        callback = contest_callback.ContestsCallback(dbconn=mock_dbconn)
        callback(
            channel=mock.MagicMock(),
            _method=None,
            _properties=None,
            body=json.dumps(payload).encode('utf-8'),
        )

    mock_dbconn.rollback.assert_called_once()
    assert mock_cur.executemany.call_count == 1
