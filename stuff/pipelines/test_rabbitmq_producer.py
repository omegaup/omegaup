#!/usr/bin/env python3

'''test rabbitmq_producer module: publisher confirms.'''

import json

from typing import Any, List, Optional, Tuple, cast

import pika.exceptions
import pytest
import pytest_mock

import database.contest
import producer_contest
import rabbitmq_producer


def _producer(
        mocker: pytest_mock.MockerFixture
) -> Tuple[rabbitmq_producer.RabbitmqProducer, Any]:
    channel = mocker.MagicMock()
    producer = rabbitmq_producer.RabbitmqProducer(
        queue='contest',
        exchange='certificates',
        routing_key='ContestQueue',
        channel=channel)
    return producer, channel


def test_enables_publisher_confirms(
        mocker: pytest_mock.MockerFixture) -> None:
    '''The channel enables publisher confirms on construction.'''
    _, channel = _producer(mocker)
    channel.confirm_delivery.assert_called_once()


def test_send_message_confirmed(mocker: pytest_mock.MockerFixture) -> None:
    '''A confirmed publish uses mandatory and persistent delivery.'''
    producer, channel = _producer(mocker)
    producer.send_message('{"contest_id": 1}')
    published = channel.basic_publish.call_args.kwargs
    assert published['mandatory'] is True
    assert published['properties'].delivery_mode == 2


def test_send_message_unroutable_raises(
        mocker: pytest_mock.MockerFixture) -> None:
    '''An unroutable message raises MessageNotConfirmedError.'''
    producer, channel = _producer(mocker)
    channel.basic_publish.side_effect = pika.exceptions.UnroutableError([])
    with pytest.raises(rabbitmq_producer.MessageNotConfirmedError):
        producer.send_message('{"contest_id": 1}')


def test_send_message_nack_raises(
        mocker: pytest_mock.MockerFixture) -> None:
    '''A broker nack raises MessageNotConfirmedError.'''
    producer, channel = _producer(mocker)
    channel.basic_publish.side_effect = pika.exceptions.NackError([])
    with pytest.raises(rabbitmq_producer.MessageNotConfirmedError):
        producer.send_message('{"contest_id": 1}')


def test_send_message_amqp_error_raises(
        mocker: pytest_mock.MockerFixture) -> None:
    '''A generic AMQP error raises MessageNotConfirmedError.'''
    producer, channel = _producer(mocker)
    channel.basic_publish.side_effect = pika.exceptions.AMQPChannelError()
    with pytest.raises(rabbitmq_producer.MessageNotConfirmedError):
        producer.send_message('{"contest_id": 1}')


def _contest(contest_id: int) -> database.contest.ContestCertificate:
    '''Builds a contest message for the batch tests.'''
    return database.contest.ContestCertificate(
        certificate_cutoff=1,
        alias='contest-%d' % contest_id,
        scoreboard_url='url',
        contest_id=contest_id,
        ranking=[])


def test_batch_continues_and_reports_failed_contests(
        mocker: pytest_mock.MockerFixture,
        caplog: pytest.LogCaptureFixture) -> None:
    '''A failed publication does not stop the batch and is reported.'''
    mocker.patch(
        'producer_contest.get_contests_from_db',
        return_value=[_contest(1), _contest(2), _contest(3)])
    producer = mocker.MagicMock()
    producer.send_message.side_effect = [
        None,
        rabbitmq_producer.MessageNotConfirmedError('nack'),
        None,
    ]
    mocker.patch('rabbitmq_producer.RabbitmqProducer', return_value=producer)

    with pytest.raises(
            rabbitmq_producer.UnconfirmedPublicationsError) as raised:
        producer_contest.send_contest_message_to_client(
            cur=mocker.MagicMock(),
            channel=mocker.MagicMock(),
            client=mocker.MagicMock())

    failure = cast(
        rabbitmq_producer.UnconfirmedPublicationsError, raised.value)
    assert producer.send_message.call_count == 3
    assert failure.failed_ids == [2]
    assert 'Contest 2 was not confirmed' in caplog.text


@pytest.mark.parametrize(
    'send_results, unconfirmed_ids',
    [
        ([None, None], []),
        ([None, rabbitmq_producer.MessageNotConfirmedError('nack')], [3]),
    ],
)  # type: ignore
def test_batch_continues_and_reports_failed_scoreboards(
        mocker: pytest_mock.MockerFixture,
        caplog: pytest.LogCaptureFixture,
        send_results: List[Optional[Exception]],
        unconfirmed_ids: List[int]) -> None:
    '''A failed scoreboard does not stop the other contests.'''
    mocker.patch(
        'database.contest.get_all_certificates_for_contests', return_value=[])
    cur = mocker.MagicMock()
    cur.__iter__.return_value = iter([
        {
            'certificate_cutoff': 1,
            'contest_id': contest_id,
            'alias': f'contest-{contest_id}',
            'scoreboard_url': 'url',
        } for contest_id in (1, 2, 3)
    ])

    def scoreboard(*, contest_alias: str, token: str) -> Any:
        '''Fails only for the second contest.'''
        assert token == 'url'
        if contest_alias == 'contest-2':
            raise RuntimeError('scoreboard unavailable')
        return mocker.MagicMock(ranking=[
            mocker.MagicMock(username=f'user-{contest_alias}', place=1)])

    client = mocker.MagicMock()
    client.contest.scoreboard.side_effect = scoreboard
    producer = mocker.MagicMock()
    producer.send_message.side_effect = send_results
    mocker.patch('rabbitmq_producer.RabbitmqProducer', return_value=producer)

    with pytest.raises(producer_contest.FailedScoreboardsError) as raised:
        producer_contest.send_contest_message_to_client(
            cur=cur,
            channel=mocker.MagicMock(),
            client=client)

    messages = [
        json.loads(call.args[0])
        for call in producer.send_message.call_args_list]
    assert [message['contest_id'] for message in messages] == [1, 3]
    assert [message['ranking'] for message in messages] == [
        [{'username': 'user-contest-1', 'place': '1'}],
        [{'username': 'user-contest-3', 'place': '1'}],
    ]
    failure = cast(producer_contest.FailedScoreboardsError, raised.value)
    assert failure.failed_ids == [2]
    assert failure.unconfirmed_ids == unconfirmed_ids
    assert 'Failed to get the scoreboard of contest 2' in caplog.text


def test_batch_without_failures_does_not_raise(
        mocker: pytest_mock.MockerFixture) -> None:
    '''A batch where every message is confirmed finishes without error.'''
    mocker.patch(
        'producer_contest.get_contests_from_db',
        return_value=[_contest(1), _contest(2)])
    producer = mocker.MagicMock()
    producer.send_message.return_value = None
    mocker.patch('rabbitmq_producer.RabbitmqProducer', return_value=producer)

    producer_contest.send_contest_message_to_client(
        cur=mocker.MagicMock(),
        channel=mocker.MagicMock(),
        client=mocker.MagicMock())

    assert producer.send_message.call_count == 2
