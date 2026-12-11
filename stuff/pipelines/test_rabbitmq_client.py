#!/usr/bin/env python3

'''test rabbitmq_client module: ack and nack decisions.'''

import json
from typing import Any

import pika
import pika.exceptions
import pytest
import pytest_mock
from mysql.connector import errors

import contest_callback
import rabbitmq_client
import rabbitmq_connection


def _valid_body() -> bytes:
    '''Returns a structurally valid contest message body.'''
    return json.dumps({
        'certificate_cutoff': 3,
        'alias': 'x',
        'scoreboard_url': 'abc',
        'contest_id': 1,
        'ranking': [{'username': 'user_1', 'place': '1'}],
    }).encode('utf-8')


def _deliver(
        mocker: pytest_mock.MockerFixture,
        callback: Any,
        body: bytes = b'{}',
        is_open: bool = True,
        retry_count: Any = 0,
) -> Any:
    '''Runs one delivery through _process_and_ack and returns the channel.'''
    channel = mocker.MagicMock()
    channel.is_open = is_open
    method = mocker.MagicMock()
    method.delivery_tag = 7
    rabbitmq_client._process_and_ack(  # pylint: disable=protected-access
        channel=channel,
        method=method,
        properties=pika.BasicProperties(
            headers={rabbitmq_client.RETRY_COUNT_HEADER: retry_count}),
        body=body,
        callback=callback)
    return channel


def _assert_retried(channel: Any, count: int = 1) -> None:
    '''Checks a confirmed retry and the original acknowledgement.'''
    published = channel.basic_publish.call_args.kwargs
    assert published['routing_key'] == rabbitmq_connection.RETRY_ROUTING_KEY
    assert published['mandatory'] is True
    assert published['properties'].headers[
        rabbitmq_client.RETRY_COUNT_HEADER] == count
    channel.basic_ack.assert_called_once_with(delivery_tag=7)
    channel.basic_nack.assert_not_called()


def test_success_acks(mocker: pytest_mock.MockerFixture) -> None:
    '''A successful callback acknowledges the message.'''
    channel = _deliver(mocker, mocker.MagicMock())
    channel.basic_ack.assert_called_once_with(delivery_tag=7)
    channel.basic_nack.assert_not_called()


def test_unrecoverable_nacks_without_requeue(
        mocker: pytest_mock.MockerFixture
) -> None:
    '''A permanent error is rejected without requeueing.'''
    callback = mocker.MagicMock(
        side_effect=rabbitmq_client.UnrecoverableMessageError('bad'))
    channel = _deliver(mocker, callback)
    channel.basic_nack.assert_called_once_with(delivery_tag=7, requeue=False)
    channel.basic_ack.assert_not_called()


def test_transient_is_scheduled_for_retry(
        mocker: pytest_mock.MockerFixture
) -> None:
    '''A transient error is published to the retry queue.'''
    callback = mocker.MagicMock(
        side_effect=rabbitmq_client.TransientMessageError('temporary'))
    _assert_retried(_deliver(mocker, callback))


def test_transient_at_limit_goes_to_dlq(
        mocker: pytest_mock.MockerFixture
) -> None:
    '''A transient error reaches the DLQ after the retry limit.'''
    callback = mocker.MagicMock(
        side_effect=rabbitmq_client.TransientMessageError('temporary'))
    channel = _deliver(
        mocker, callback, retry_count=rabbitmq_client.MAX_RETRIES)
    channel.basic_nack.assert_called_once_with(delivery_tag=7, requeue=False)
    channel.basic_publish.assert_not_called()


@pytest.mark.parametrize('count', ['bad', -1, None])
def test_invalid_retry_count_is_reset(
        mocker: pytest_mock.MockerFixture, count: Any
) -> None:
    '''An invalid retry count cannot bypass the limit.'''
    callback = mocker.MagicMock(
        side_effect=rabbitmq_client.TransientMessageError('temporary'))
    _assert_retried(_deliver(mocker, callback, retry_count=count))


def test_retry_publish_failure_keeps_original_unacked(
        mocker: pytest_mock.MockerFixture
) -> None:
    '''A failed retry publication does not acknowledge the original.'''
    channel = mocker.MagicMock()
    channel.is_open = True
    channel.basic_publish.side_effect = pika.exceptions.UnroutableError([])
    method = mocker.MagicMock(delivery_tag=7)
    callback = mocker.MagicMock(
        side_effect=rabbitmq_client.TransientMessageError('temporary'))
    with pytest.raises(pika.exceptions.UnroutableError):
        rabbitmq_client._process_and_ack(  # pylint: disable=protected-access
            channel=channel, method=method,
            properties=pika.BasicProperties(), body=b'{}', callback=callback)
    channel.basic_ack.assert_not_called()


def test_receive_enables_confirms_and_qos(
        mocker: pytest_mock.MockerFixture
) -> None:
    '''The consumer confirms retries and limits pending deliveries.'''
    channel = mocker.MagicMock()
    channel.basic_get.return_value = (None, None, None)
    rabbitmq_client.receive_messages(
        queue='test', exchange='certificates', routing_key='test',
        channel=channel, callback=mocker.MagicMock(),
        stop_after_message=True)
    channel.confirm_delivery.assert_called_once_with()
    channel.basic_qos.assert_called_once_with(prefetch_count=1)


def test_closed_channel_is_left_alone(
        mocker: pytest_mock.MockerFixture
) -> None:
    '''Nothing is acknowledged or rejected on a closed channel.'''
    callback = mocker.MagicMock(
        side_effect=rabbitmq_client.TransientMessageError('temporary'))
    channel = _deliver(mocker, callback, is_open=False)
    channel.basic_ack.assert_not_called()
    channel.basic_nack.assert_not_called()


@pytest.mark.parametrize(
    'error',
    [
        errors.InterfaceError(  # type: ignore[attr-defined]
            'MySQL server is unavailable'),
        errors.OperationalError(  # type: ignore[attr-defined]
            'Lost connection to MySQL server'),
        errors.InternalError(  # type: ignore[attr-defined]
            'Deadlock found', errno=1213),
        ConnectionError('connection reset'),
        TimeoutError('timed out'),
    ],
)  # type: ignore
def test_infrastructure_failure_is_retried(
        mocker: pytest_mock.MockerFixture,
        error: Exception
) -> None:
    '''An infrastructure failure in the real callback is retried.'''
    dbconn = mocker.MagicMock()
    dbconn.ping.side_effect = error
    callback = contest_callback.ContestsCallback(dbconn=dbconn)
    _assert_retried(_deliver(mocker, callback, body=_valid_body()))


def test_access_denied_failure_is_not_requeued(
        mocker: pytest_mock.MockerFixture
) -> None:
    '''A wrapped access-denied error is rejected without requeueing.'''
    error = errors.InterfaceError(  # type: ignore[attr-defined]
        'Can not reconnect to MySQL after 3 attempt(s)')
    error.__cause__ = errors.ProgrammingError(  # type: ignore[attr-defined]
        'Access denied', errno=1045)
    dbconn = mocker.MagicMock()
    dbconn.ping.side_effect = error
    callback = contest_callback.ContestsCallback(dbconn=dbconn)

    channel = _deliver(mocker, callback, body=_valid_body())

    channel.basic_nack.assert_called_once_with(delivery_tag=7, requeue=False)
    channel.basic_ack.assert_not_called()


@pytest.mark.parametrize(
    'body',
    [
        b'not json at all',
        b'{}',
        json.dumps({
            'certificate_cutoff': 3,
            'alias': 'x',
            'scoreboard_url': 'abc',
            'contest_id': 1,
            'ranking': [{'username': 'user_1', 'place': 'abc'}],
        }).encode('utf-8'),
    ],
)  # type: ignore
def test_permanent_failure_is_not_requeued(
        mocker: pytest_mock.MockerFixture,
        body: bytes
) -> None:
    '''A data error in the real callback is rejected without requeueing.'''
    callback = contest_callback.ContestsCallback(dbconn=mocker.MagicMock())
    channel = _deliver(mocker, callback, body=body)
    channel.basic_nack.assert_called_once_with(delivery_tag=7, requeue=False)
    channel.basic_ack.assert_not_called()


def test_unexpected_failure_is_not_requeued(
        mocker: pytest_mock.MockerFixture
) -> None:
    '''An unexpected exception in the real callback is not retried.'''
    dbconn = mocker.MagicMock()
    dbconn.ping.side_effect = RuntimeError('unexpected')
    callback = contest_callback.ContestsCallback(dbconn=dbconn)
    channel = _deliver(mocker, callback, body=_valid_body())
    channel.basic_nack.assert_called_once_with(delivery_tag=7, requeue=False)
    channel.basic_ack.assert_not_called()
